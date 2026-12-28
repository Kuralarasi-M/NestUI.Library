import { useEffect, useState } from "react";
import { MessageSquareQuote, Menu, Sparkles, CheckCircle2 } from "lucide-react";
import { getTodayIdiom, type IdiomPhrase } from "../services/idiomsService";
import { completeLearningActivity } from "../services/progressService";

interface IdiomsPageProps {
  onOpenMenu?: () => void;
}

export default function IdiomsPage({ onOpenMenu }: IdiomsPageProps) {
  const [todayIdiom, setTodayIdiom] = useState<IdiomPhrase | null>(null);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const today = await getTodayIdiom().catch(() => null);
        setTodayIdiom(today);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handlePracticeComplete() {
    try {
      await completeLearningActivity("Idiom", 10);
      setCompleted(true);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          {onOpenMenu && (
            <button onClick={onOpenMenu} className="lg:hidden p-2 rounded-xl border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <Menu size={20} />
            </button>
          )}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
              <MessageSquareQuote className="w-7 h-7 text-purple-600 dark:text-purple-400" /> Idiom of the Day
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              Focus on one practical English idiom each day with Tamil meaning and conversation usage.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-secondary)" }}>Loading today&apos;s idiom...</p>
        ) : todayIdiom ? (
          <section className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                <Sparkles size={13} /> Today&apos;s Idiom
              </span>
              <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full">
                {todayIdiom.difficulty}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black">&ldquo;{todayIdiom.phrase}&rdquo;</h2>
            <p className="text-sm sm:text-base text-purple-100">{todayIdiom.englishMeaning}</p>
            {todayIdiom.tamilMeaning && (
              <p className="text-sm font-bold text-amber-200">{todayIdiom.tamilMeaning}</p>
            )}
            {todayIdiom.exampleSentence && (
              <div className="rounded-2xl bg-white/10 p-4 text-xs sm:text-sm italic">
                &ldquo;{todayIdiom.exampleSentence}&rdquo;
              </div>
            )}
            {todayIdiom.conversationUsage && (
              <div className="rounded-2xl bg-black/20 p-4 text-xs sm:text-sm leading-relaxed">
                <strong className="block mb-1 text-purple-200">Conversation Usage:</strong>
                {todayIdiom.conversationUsage}
              </div>
            )}
            <button
              onClick={handlePracticeComplete}
              disabled={completed}
              className="rounded-xl bg-white text-purple-700 px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-purple-50 transition"
            >
              <CheckCircle2 size={15} />
              {completed ? "Practiced (+15 pts)" : "Mark Today's Idiom Practiced (+15 pts)"}
            </button>
          </section>
        ) : (
          <div className="rounded-3xl border p-8 text-center" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No idiom available today. Admins can add idioms in Admin Studio.</p>
          </div>
        )}
      </div>
    </main>
  );
}
