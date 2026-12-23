import { useEffect, useState } from "react";
import { Sparkles, Volume2, CheckCircle2, Menu } from "lucide-react";
import {
  getAllLetters,
  getTodayLetter,
  completeLetterActivity,
  type LetterLesson,
} from "../services/lettersService";

interface LettersPageProps {
  onOpenMenu?: () => void;
}

export default function LettersPage({ onOpenMenu }: LettersPageProps) {
  const [todayLetter, setTodayLetter] = useState<LetterLesson | null>(null);
  const [letters, setLetters] = useState<LetterLesson[]>([]);
  const [selected, setSelected] = useState<LetterLesson | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [today, all] = await Promise.all([
          getTodayLetter().catch(() => null),
          getAllLetters(),
        ]);
        setTodayLetter(today);
        setLetters(all);
        setSelected(today || all[0] || null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  }

  async function handleSubmitActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setFeedback(null);
    try {
      const res = await completeLetterActivity(selected.id, answer);
      setFeedback({ ok: res.correct, msg: res.message });
    } catch (err: any) {
      setFeedback({ ok: false, msg: err?.message || "Could not submit activity." });
    }
  }

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          {onOpenMenu && (
            <button onClick={onOpenMenu} className="lg:hidden p-2 rounded-xl border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <Menu size={20} />
            </button>
          )}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
              <Sparkles className="w-7 h-7 text-emerald-600 dark:text-emerald-400" /> Letter Learning
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              Master English alphabet sounds, pronunciations, and example words.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-secondary)" }}>Loading letter lessons...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Letter Selector */}
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>
                Available Letters
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-3 gap-2">
                {letters.map((l) => {
                  const isActive = selected?.id === l.id;
                  const isToday = todayLetter?.id === l.id;
                  return (
                    <button
                      key={l.id}
                      onClick={() => {
                        setSelected(l);
                        setAnswer("");
                        setFeedback(null);
                      }}
                      className={`relative p-3 rounded-2xl border font-black text-xl transition ${
                        isActive ? "bg-emerald-600 text-white border-emerald-600 shadow-md" : "hover:opacity-80"
                      }`}
                      style={!isActive ? { backgroundColor: "var(--surface)", borderColor: "var(--border)" } : undefined}
                    >
                      {l.letter}
                      {isToday && (
                        <span className="absolute -top-1.5 -right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-900">
                          Today
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Letter Detail */}
            <div className="lg:col-span-8">
              {selected ? (
                <div className="rounded-3xl border p-6 sm:p-8 space-y-6 shadow-xs" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-4xl font-black">
                        {selected.letter}
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold">Letter {selected.letter}</h2>
                        <p className="text-sm font-mono" style={{ color: "var(--text-secondary)" }}>
                          {selected.pronunciation}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => speak(`${selected.letter}. ${selected.exampleWords}`)}
                      className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-80"
                      style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}
                    >
                      <Volume2 size={16} /> Hear Sound
                    </button>
                  </div>

                  <div className="rounded-2xl p-4 border space-y-1" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                      Explanation
                    </p>
                    <p className="text-sm leading-relaxed">{selected.explanation}</p>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>
                      Example Words
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selected.exampleWords.split(",").map((w, idx) => {
                        const word = w.trim();
                        if (!word) return null;
                        return (
                          <button
                            key={idx}
                            onClick={() => speak(word)}
                            className="px-3.5 py-2 rounded-xl border text-sm font-semibold flex items-center gap-1.5 hover:opacity-80"
                            style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}
                          >
                            {word} <Volume2 size={13} className="text-emerald-500" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selected.activityPrompt && (
                    <form onSubmit={handleSubmitActivity} className="rounded-2xl border p-5 space-y-3" style={{ borderColor: "var(--border)" }}>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Practice Activity
                      </p>
                      <p className="text-sm font-medium">{selected.activityPrompt}</p>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          value={answer}
                          onChange={(e) => setAnswer(e.target.value)}
                          placeholder="Type your answer..."
                          className="flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none"
                          style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-600 text-white px-5 py-2.5 text-xs font-bold hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 size={15} /> Check &amp; Complete
                        </button>
                      </div>
                      {feedback && (
                        <p className={`text-xs font-semibold ${feedback.ok ? "text-emerald-500" : "text-rose-500"}`}>
                          {feedback.msg}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              ) : (
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No letter lessons available.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
