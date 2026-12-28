import { useEffect } from "react";
import { Lottie } from "lottie-react";
import confetti from "canvas-confetti";
import streakStar from "../../assets/streak-star.json";

interface GameCompleteModalProps {
  gameTitle: string;
  earnedPoints: number;
  onPlayAgain: () => void;
  onBackToGames: () => void;
}

export default function GameCompleteModal({
  gameTitle,
  earnedPoints,
  onPlayAgain,
  onBackToGames,
}: GameCompleteModalProps) {
  useEffect(() => {
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        className="w-full max-w-md rounded-3xl border p-6 sm:p-8 text-center space-y-4 shadow-2xl"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text-primary)" }}
      >
        <Lottie src={streakStar} className="w-28 h-28 mx-auto" autoplay loop={false} />
        <h2 className="text-2xl font-black">{gameTitle} Complete!</h2>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          You earned <strong className="text-indigo-600 dark:text-indigo-400">+{earnedPoints} bonus points</strong> in this round.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="rounded-xl border px-4 py-2.5 text-xs font-bold"
            style={{ borderColor: "var(--border)" }}
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={onBackToGames}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
          >
            Back to Games
          </button>
        </div>
      </div>
    </div>
  );
}
