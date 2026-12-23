import { useEffect, useState } from "react";
import { BookOpen, Volume2, CheckCircle2, Menu, Sparkles } from "lucide-react";
import { getDailyWords, markWordAsLearned, type DailyBatchResponse } from "../services/englishLearningService";

interface DailyWordsPageProps {
  onOpenMenu?: () => void;
}

export default function DailyWordsPage({ onOpenMenu }: DailyWordsPageProps) {
  const [batch, setBatch] = useState<DailyBatchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<number | null>(null);

  async function loadWords() {
    try {
      setLoading(true);
      const data = await getDailyWords();
      setBatch(data);
    } catch (err) {
      console.error("Failed to load daily words", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWords();
  }, []);

  async function handleMarkLearned(wordId: number) {
    try {
      setMarkingId(wordId);
      await markWordAsLearned(wordId);
      setBatch((prev) =>
        prev
          ? {
              ...prev,
              words: prev.words.map((w) => (w.id === wordId ? { ...w, isLearned: true } : w)),
            }
          : prev
      );
    } catch (err) {
      console.error(err);
    } finally {
      setMarkingId(null);
    }
  }

  function playAudio(audioUrl?: string, word?: string) {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(() => speak(word));
    } else {
      speak(word);
    }
  }

  function speak(text?: string) {
    if (!text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            {onOpenMenu && (
              <button
                onClick={onOpenMenu}
                className="lg:hidden p-2 rounded-xl border"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
              >
                <Menu size={20} />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <Sparkles size={14} /> Daily Vocabulary ({batch?.timezone || "Asia/Kolkata"})
              </div>
              <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5 mt-1">
                <BookOpen className="w-7 h-7 text-indigo-600 dark:text-indigo-400" /> Daily 3 English Words
              </h1>
            </div>
          </div>
          {batch?.date && (
            <span className="text-xs font-bold px-3 py-1.5 rounded-full border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              {batch.date}
            </span>
          )}
        </div>

        {batch?.notice && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-700/50 p-4 text-xs font-medium text-amber-800 dark:text-amber-200">
            {batch.notice}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm" style={{ color: "var(--text-secondary)" }}>
            Loading today&apos;s words...
          </div>
        ) : !batch || batch.words.length === 0 ? (
          <div className="rounded-3xl border p-8 text-center" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              No daily words are published for today yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {batch.words.map((word) => (
              <div
                key={word.id}
                className="rounded-3xl border p-6 shadow-xs space-y-4"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                        {word.order}
                      </span>
                      <h2 className="text-2xl font-black">{word.word}</h2>
                      {word.partOfSpeech && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold">
                          {word.partOfSpeech}
                        </span>
                      )}
                      <span className="text-xs px-2.5 py-0.5 rounded-full border" style={{ borderColor: "var(--border)" }}>
                        {word.difficulty}
                      </span>
                    </div>
                    {word.phonetic && (
                      <p className="text-sm font-mono mt-1 ml-10" style={{ color: "var(--text-secondary)" }}>
                        {word.phonetic}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => playAudio(word.audioUrl, word.word)}
                      className="px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-80"
                      style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}
                    >
                      <Volume2 size={15} /> Pronounce
                    </button>

                    <button
                      onClick={() => handleMarkLearned(word.id)}
                      disabled={word.isLearned || markingId === word.id}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                        word.isLearned
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                    >
                      <CheckCircle2 size={15} />
                      {word.isLearned ? "Learned" : markingId === word.id ? "Saving..." : "Mark as Learned"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl p-4 border" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
                    <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "var(--text-secondary)" }}>
                      English Meaning
                    </p>
                    <p className="text-sm leading-relaxed">{word.meaning}</p>
                  </div>

                  <div className="rounded-2xl p-4 border" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
                    <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "var(--text-secondary)" }}>
                      Tamil Meaning
                    </p>
                    <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      {word.tamilMeaning || "Tamil meaning not added yet."}
                    </p>
                  </div>
                </div>

                {word.exampleSentence && (
                  <div className="rounded-2xl p-4 border flex items-center justify-between gap-3" style={{ borderColor: "var(--border)" }}>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "var(--text-secondary)" }}>
                        Example Sentence
                      </p>
                      <p className="text-sm italic">&ldquo;{word.exampleSentence}&rdquo;</p>
                    </div>
                    <button
                      onClick={() => speak(word.exampleSentence)}
                      className="p-2 rounded-xl border shrink-0 hover:opacity-80"
                      style={{ borderColor: "var(--border)" }}
                      title="Read sentence aloud"
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
