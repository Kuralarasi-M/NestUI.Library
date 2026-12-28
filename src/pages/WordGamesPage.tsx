import { useEffect, useState } from "react";
import {
  Gamepad2,
  Menu,
  ArrowLeft,
  HelpCircle,
  Trophy,
  Link2,
  ListOrdered,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import {
  getDailyGamePack,
  type DailyGamePack,
  type FeaturedGameId,
} from "../services/wordGamesService";
import { completeLearningActivity } from "../services/progressService";
import MatchMeaningGame from "../components/games/MatchMeaningGame";
import GuessTheWordGame from "../components/games/GuessTheWordGame";
import SentenceOrderGame from "../components/games/SentenceOrderGame";
import GameCompleteModal from "../components/games/GameCompleteModal";

interface WordGamesPageProps {
  onOpenMenu?: () => void;
}

interface GameCardMeta {
  id: FeaturedGameId;
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate";
  duration: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  accentClass: string;
}

const GAME_CARDS: GameCardMeta[] = [
  {
    id: "match-meaning",
    title: "Match Meaning",
    description: "Pair each English vocabulary word with its English or Tamil meaning.",
    difficulty: "Beginner",
    duration: "~45 sec",
    icon: Link2,
    accentClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "guess-word",
    title: "Guess the Word",
    description: "Read the meaning clue and masked sentence to pick the right word.",
    difficulty: "Intermediate",
    duration: "~60 sec",
    icon: HelpCircle,
    accentClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  {
    id: "sentence-order",
    title: "Sentence Order",
    description: "Tap shuffled words in order to rebuild the real-life example sentence.",
    difficulty: "Intermediate",
    duration: "~60 sec",
    icon: ListOrdered,
    accentClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
];

export default function WordGamesPage({ onOpenMenu }: WordGamesPageProps) {
  const [pack, setPack] = useState<DailyGamePack | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeGame, setActiveGame] = useState<FeaturedGameId | null>(null);
  const [roundKey, setRoundKey] = useState(0);
  const [sessionScore, setSessionScore] = useState(0);
  const [completedPoints, setCompletedPoints] = useState<number | null>(null);

  useEffect(() => {
    getDailyGamePack()
      .then((res) => setPack(res))
      .catch(() => setPack({ featuredGame: "match-meaning", words: [] }))
      .finally(() => setLoading(false));
  }, []);

  const activeMeta = GAME_CARDS.find((g) => g.id === activeGame) || null;
  const featuredMeta = GAME_CARDS.find((g) => g.id === pack?.featuredGame) || GAME_CARDS[0];

  function handleGameComplete(earned: number) {
    setSessionScore((prev) => prev + earned);
    setCompletedPoints(earned);
    if (earned > 0 && activeGame) {
      completeLearningActivity(`Game:${activeGame}`, earned).catch(() => {});
    }
  }

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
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
            {activeGame && (
              <button
                type="button"
                onClick={() => {
                  setActiveGame(null);
                  setCompletedPoints(null);
                }}
                className="px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
              >
                <ArrowLeft size={14} /> All Games
              </button>
            )}
            <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
              <Gamepad2 className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
              {activeMeta ? activeMeta.title : "Daily Mini Games"}
            </h1>
          </div>

          <div
            className="inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-bold"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <Trophy size={15} className="text-amber-500" />
            <span>Session Score: {sessionScore} pts</span>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-center py-12" style={{ color: "var(--text-secondary)" }}>
            Loading today&apos;s game pack...
          </p>
        ) : !pack || pack.words.length === 0 ? (
          <div className="rounded-3xl border p-8 text-center space-y-2" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="text-sm font-bold">No vocabulary words ready for games yet.</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Ask an admin to add vocabulary words and run the dictionary job in Admin Studio.
            </p>
          </div>
        ) : !activeGame ? (
          <>
            {/* Featured Today's 1-Minute Game Banner */}
            <section className="rounded-3xl p-6 bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                  <Sparkles size={12} /> Today&apos;s 1-Minute Game
                </span>
                <h2 className="text-xl sm:text-2xl font-black">
                  Today&apos;s Pick: {featuredMeta.title} — {featuredMeta.duration}
                </h2>
                <p className="text-xs sm:text-sm text-indigo-100">{featuredMeta.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRoundKey((k) => k + 1);
                  setActiveGame(featuredMeta.id);
                }}
                className="rounded-xl bg-white text-indigo-700 px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-indigo-50 transition"
              >
                Play Now <ArrowRight size={14} />
              </button>
            </section>

            {/* Balanced 3-Column Grid */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {GAME_CARDS.map((card) => {
                const Icon = card.icon;
                const isFeatured = card.id === featuredMeta.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setRoundKey((k) => k + 1);
                      setActiveGame(card.id);
                    }}
                    className={`rounded-3xl border p-6 text-left flex flex-col justify-between gap-5 transition hover:-translate-y-0.5 hover:border-indigo-500 ${
                      isFeatured ? "ring-2 ring-indigo-500/40" : ""
                    }`}
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${card.accentClass}`}>
                          <Icon size={22} />
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-500/10" style={{ color: "var(--text-secondary)" }}>
                          {card.difficulty}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold">{card.title}</h3>
                        <p className="text-xs mt-1 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                          {card.description}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      Play ({card.duration}) <ArrowRight size={14} />
                    </span>
                  </button>
                );
              })}
            </section>
          </>
        ) : (
          <section key={`${activeGame}-${roundKey}`}>
            {activeGame === "match-meaning" && (
              <MatchMeaningGame words={pack.words} onComplete={handleGameComplete} />
            )}
            {activeGame === "guess-word" && (
              <GuessTheWordGame words={pack.words} onComplete={handleGameComplete} />
            )}
            {activeGame === "sentence-order" && (
              <SentenceOrderGame words={pack.words} onComplete={handleGameComplete} />
            )}
          </section>
        )}

        {completedPoints !== null && activeMeta && (
          <GameCompleteModal
            gameTitle={activeMeta.title}
            earnedPoints={completedPoints}
            onPlayAgain={() => {
              setCompletedPoints(null);
              setRoundKey((k) => k + 1);
            }}
            onBackToGames={() => {
              setCompletedPoints(null);
              setActiveGame(null);
            }}
          />
        )}
      </div>
    </main>
  );
}
