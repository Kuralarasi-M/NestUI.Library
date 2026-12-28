import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Languages } from "lucide-react";
import type { DailyGameWord } from "../../services/wordGamesService";

interface MatchMeaningGameProps {
  words: DailyGameWord[];
  onComplete: (earnedPoints: number) => void;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function MatchMeaningGame({ words, onComplete }: MatchMeaningGameProps) {
  const [useTamil, setUseTamil] = useState(false);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
  const [score, setScore] = useState(0);

  const hasTamil = useMemo(() => words.some((w) => w.tamilMeaning.trim().length > 0), [words]);
  const leftItems = useMemo(() => shuffle(words.map((w) => ({ id: w.id, text: w.word }))), [words]);
  const rightItems = useMemo(
    () =>
      shuffle(
        words.map((w) => ({
          id: w.id,
          english: w.englishMeaning,
          tamil: w.tamilMeaning || w.englishMeaning,
        }))
      ),
    [words]
  );

  useEffect(() => {
    if (selectedLeft === null || selectedRight === null) return;

    if (selectedLeft === selectedRight) {
      const nextMatched = [...matchedIds, selectedLeft];
      const nextScore = score + 5;
      setMatchedIds(nextMatched);
      setScore(nextScore);
      setSelectedLeft(null);
      setSelectedRight(null);

      if (nextMatched.length === words.length) {
        const timer = window.setTimeout(() => onComplete(nextScore), 450);
        return () => window.clearTimeout(timer);
      }
    } else {
      setWrongPair({ left: selectedLeft, right: selectedRight });
      const timer = window.setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 500);
      return () => window.clearTimeout(timer);
    }
  }, [selectedLeft, selectedRight]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
          Matched {matchedIds.length} of {words.length} · <strong className="text-indigo-600 dark:text-indigo-400">+{score} pts</strong>
        </p>
        {hasTamil && (
          <button
            type="button"
            onClick={() => setUseTamil((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <Languages size={14} /> {useTamil ? "தமிழ்" : "EN"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          {leftItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedLeft === item.id;
            const isWrong = wrongPair?.left === item.id;

            return (
              <button
                key={item.id}
                type="button"
                disabled={isMatched}
                onClick={() => setSelectedLeft(item.id)}
                className={`w-full rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition flex items-center justify-between ${
                  isMatched
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : isWrong
                    ? "border-rose-500 bg-rose-500/10 text-rose-500 animate-pulse"
                    : isSelected
                    ? "border-indigo-600 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400"
                    : "hover:border-indigo-400"
                }`}
                style={!isMatched && !isWrong && !isSelected ? { backgroundColor: "var(--surface)", borderColor: "var(--border)" } : undefined}
              >
                <span>{item.text}</span>
                {isMatched && <CheckCircle2 size={16} />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedRight === item.id;
            const isWrong = wrongPair?.right === item.id;

            return (
              <button
                key={item.id}
                type="button"
                disabled={isMatched}
                onClick={() => setSelectedRight(item.id)}
                className={`w-full rounded-2xl border px-4 py-3.5 text-left text-xs sm:text-sm font-medium transition flex items-center justify-between gap-2 ${
                  isMatched
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : isWrong
                    ? "border-rose-500 bg-rose-500/10 text-rose-500 animate-pulse"
                    : isSelected
                    ? "border-indigo-600 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400"
                    : "hover:border-indigo-400"
                }`}
                style={!isMatched && !isWrong && !isSelected ? { backgroundColor: "var(--surface)", borderColor: "var(--border)" } : undefined}
              >
                <span>{useTamil ? item.tamil : item.english}</span>
                {isMatched && <CheckCircle2 size={16} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
