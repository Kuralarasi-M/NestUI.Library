import { useEffect, useMemo, useState } from "react";
import { Lightbulb, RotateCcw } from "lucide-react";
import type { DailyGameWord } from "../../services/wordGamesService";

interface SentenceOrderGameProps {
  words: DailyGameWord[];
  onComplete: (earnedPoints: number) => void;
}

interface TokenChip {
  idx: number;
  text: string;
}

export default function SentenceOrderGame({ words, onComplete }: SentenceOrderGameProps) {
  const sentences = useMemo(
    () =>
      words
        .filter((w) => w.exampleSentence && w.exampleSentence.trim().split(/\s+/).length >= 3)
        .slice(0, 3),
    [words]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [bank, setBank] = useState<TokenChip[]>([]);
  const [answer, setAnswer] = useState<TokenChip[]>([]);
  const [lockedFirst, setLockedFirst] = useState(false);
  const [feedback, setFeedback] = useState<"idle" | "correct" | "wrong">("idle");
  const [score, setScore] = useState(0);

  const current = sentences[roundIdx];
  const targetTokens = useMemo(
    () => (current ? current.exampleSentence.trim().split(/\s+/) : []),
    [current]
  );

  useEffect(() => {
    if (!current) return;
    const chips: TokenChip[] = targetTokens.map((text, idx) => ({ idx, text }));
    setBank([...chips].sort(() => Math.random() - 0.5));
    setAnswer([]);
    setLockedFirst(false);
    setFeedback("idle");
  }, [roundIdx, current]);

  if (sentences.length === 0) {
    return (
      <div className="rounded-3xl border p-8 text-center space-y-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <p className="text-sm font-semibold">No example sentences available in today&apos;s pack yet.</p>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Run the dictionary fetch job on your vocabulary words to populate example sentences.
        </p>
      </div>
    );
  }

  function moveToAnswer(chip: TokenChip) {
    if (feedback !== "idle") return;
    setBank((prev) => prev.filter((c) => c.idx !== chip.idx));
    setAnswer((prev) => [...prev, chip]);
  }

  function moveToBank(chip: TokenChip, pos: number) {
    if (feedback !== "idle") return;
    if (lockedFirst && pos === 0) return;
    setAnswer((prev) => prev.filter((c) => c.idx !== chip.idx));
    setBank((prev) => [...prev, chip]);
  }

  function handleHint() {
    if (lockedFirst || targetTokens.length === 0 || feedback !== "idle") return;
    const firstText = targetTokens[0];
    const allChips = [...answer, ...bank];
    const firstChip = allChips.find((c) => c.text === firstText);
    if (!firstChip) return;

    const remaining = allChips.filter((c) => c.idx !== firstChip.idx);
    setAnswer([firstChip]);
    setBank(remaining);
    setLockedFirst(true);
  }

  function handleCheck() {
    const attempt = answer.map((c) => c.text).join(" ");
    const target = targetTokens.join(" ");

    if (attempt === target) {
      const nextScore = score + 10;
      setScore(nextScore);
      setFeedback("correct");
      window.setTimeout(() => {
        if (roundIdx + 1 >= sentences.length) {
          onComplete(nextScore);
        } else {
          setRoundIdx((prev) => prev + 1);
        }
      }, 700);
    } else {
      setFeedback("wrong");
      window.setTimeout(() => setFeedback("idle"), 700);
    }
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <span style={{ color: "var(--text-secondary)" }}>
          Sentence {roundIdx + 1} of {sentences.length} (Word: <strong>{current.word}</strong>)
        </span>
        <span className="font-bold text-indigo-600 dark:text-indigo-400">+{score} pts</span>
      </div>

      {/* Answer Line */}
      <div
        className={`min-h-[84px] rounded-3xl border p-4 flex flex-wrap items-center gap-2 transition ${
          feedback === "correct"
            ? "border-emerald-500 bg-emerald-500/10"
            : feedback === "wrong"
            ? "border-rose-500 bg-rose-500/10 animate-pulse"
            : ""
        }`}
        style={feedback === "idle" ? { backgroundColor: "var(--surface)", borderColor: "var(--border)" } : undefined}
      >
        {answer.length === 0 ? (
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Tap words below in the correct order...
          </span>
        ) : (
          answer.map((chip, pos) => (
            <button
              key={chip.idx}
              type="button"
              onClick={() => moveToBank(chip, pos)}
              className={`rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold border transition ${
                lockedFirst && pos === 0
                  ? "bg-emerald-600 text-white border-emerald-600 cursor-default"
                  : "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
              }`}
            >
              {chip.text}
            </button>
          ))
        )}
      </div>

      {/* Word Bank */}
      <div className="flex flex-wrap gap-2">
        {bank.map((chip) => (
          <button
            key={chip.idx}
            type="button"
            onClick={() => moveToAnswer(chip)}
            className="rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold hover:border-indigo-500 transition"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            {chip.text}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCheck}
          disabled={answer.length !== targetTokens.length || feedback !== "idle"}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Check Order
        </button>
        <button
          type="button"
          onClick={handleHint}
          disabled={lockedFirst || feedback !== "idle"}
          className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold disabled:opacity-50"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <Lightbulb size={14} className="text-amber-500" /> Hint (First Word)
        </button>
        <button
          type="button"
          onClick={() => {
            const chips: TokenChip[] = targetTokens.map((text, idx) => ({ idx, text }));
            setBank([...chips].sort(() => Math.random() - 0.5));
            setAnswer([]);
            setLockedFirst(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>
    </div>
  );
}
