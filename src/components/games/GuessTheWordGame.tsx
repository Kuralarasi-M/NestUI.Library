import { useMemo, useState } from "react";
import { Languages } from "lucide-react";
import type { DailyGameWord } from "../../services/wordGamesService";

interface GuessTheWordGameProps {
  words: DailyGameWord[];
  onComplete: (earnedPoints: number) => void;
}

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default function GuessTheWordGame({ words, onComplete }: GuessTheWordGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showTamilHint, setShowTamilHint] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const current = words[currentIndex];

  const options = useMemo(() => {
    if (!current) return [];
    const distractors = words
      .filter((w) => w.id !== current.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((w) => w.word);
    return [current.word, ...distractors].sort(() => Math.random() - 0.5);
  }, [currentIndex, words]);

  if (!current) return null;

  const maskedSentence = current.exampleSentence
    ? current.exampleSentence.replace(new RegExp(escapeRegExp(current.word), "gi"), "_____")
    : "";

  function handlePick(choice: string) {
    if (selectedWord !== null) return;
    setSelectedWord(choice);

    const isCorrect = choice.toLowerCase() === current.word.toLowerCase();
    const nextScore = isCorrect ? score + 5 : score;
    if (isCorrect) setScore(nextScore);

    window.setTimeout(() => {
      setSelectedWord(null);
      setShowTamilHint(false);
      if (currentIndex + 1 >= words.length) {
        onComplete(nextScore);
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    }, 700);
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <span style={{ color: "var(--text-secondary)" }}>
          Word {currentIndex + 1} of {words.length}
        </span>
        <span className="font-bold text-indigo-600 dark:text-indigo-400">+{score} pts</span>
      </div>

      <div className="rounded-3xl border p-6 space-y-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Meaning Clue</p>
          <p className="mt-1 text-base sm:text-lg font-bold">{current.englishMeaning}</p>
        </div>

        {maskedSentence && (
          <div className="rounded-2xl p-4 text-sm italic" style={{ backgroundColor: "var(--surface-secondary)", color: "var(--text-secondary)" }}>
            &ldquo;{maskedSentence}&rdquo;
          </div>
        )}

        {current.tamilMeaning && (
          <div>
            <button
              type="button"
              onClick={() => setShowTamilHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
            >
              <Languages size={14} /> {showTamilHint ? current.tamilMeaning : "Show Tamil Hint"}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt) => {
          const isPicked = selectedWord === opt;
          const isRight = opt.toLowerCase() === current.word.toLowerCase();
          const showResult = selectedWord !== null;

          let stateClass = "hover:border-indigo-500";
          if (showResult && isRight) {
            stateClass = "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400";
          } else if (showResult && isPicked && !isRight) {
            stateClass = "border-rose-500 bg-rose-500/15 text-rose-500";
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={showResult}
              onClick={() => handlePick(opt)}
              className={`rounded-2xl border px-4 py-3.5 text-sm font-bold transition ${stateClass}`}
              style={!showResult ? { backgroundColor: "var(--surface)", borderColor: "var(--border)" } : undefined}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
