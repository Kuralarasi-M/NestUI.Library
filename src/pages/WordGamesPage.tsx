import { useEffect, useState } from "react";
import {
  Gamepad2,
  Menu,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  HelpCircle,
  Trophy,
  Shuffle,
  Link2,
  ListOrdered,
  PenLine,
} from "lucide-react";
import {
  getWordScrambleGames,
  getGuessWordGames,
  getWordMatchingGame,
  getSentenceBuilderGames,
  getFillInTheBlanksGames,
  submitGameAnswer,
  type WordScrambleChallenge,
  type GuessWordChallenge,
  type WordMatchingChallenge,
  type SentenceBuilderChallenge,
  type FillInTheBlankChallenge,
  type SubmitGameAnswerResponse,
} from "../services/wordGamesService";

interface WordGamesPageProps {
  onOpenMenu?: () => void;
}

type GameId =
  | "WordScramble"
  | "GuessWord"
  | "WordMatching"
  | "SentenceBuilder"
  | "FillInTheBlanks";

interface GameCardMeta {
  id: GameId;
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate";
  icon: React.ComponentType<{ className?: string; size?: number }>;
  accentClass: string;
}

const GAME_CARDS: GameCardMeta[] = [
  {
    id: "WordScramble",
    title: "Word Scramble",
    description: "Unscramble mixed letters to form the correct English word.",
    difficulty: "Beginner",
    icon: Shuffle,
    accentClass: "bg-blue-500/10 text-blue-600 dark:text-sky-400",
  },
  {
    id: "GuessWord",
    title: "Guess the Word",
    description: "Identify the mystery word from its definition and clues.",
    difficulty: "Intermediate",
    icon: HelpCircle,
    accentClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  {
    id: "WordMatching",
    title: "Match Meaning",
    description: "Pair each English vocabulary word with its accurate meaning.",
    difficulty: "Beginner",
    icon: Link2,
    accentClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "SentenceBuilder",
    title: "Sentence Order",
    description: "Arrange scrambled words into a grammatically correct sentence.",
    difficulty: "Intermediate",
    icon: ListOrdered,
    accentClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    id: "FillInTheBlanks",
    title: "Fill in Blanks",
    description: "Choose the right word to complete each English sentence.",
    difficulty: "Beginner",
    icon: PenLine,
    accentClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
];

export default function WordGamesPage({ onOpenMenu }: WordGamesPageProps) {
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionScore, setSessionScore] = useState(0);
  const [result, setResult] = useState<SubmitGameAnswerResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [scrambles, setScrambles] = useState<WordScrambleChallenge[]>([]);
  const [scIdx, setScIdx] = useState(0);
  const [scInput, setScInput] = useState("");

  const [guesses, setGuesses] = useState<GuessWordChallenge[]>([]);
  const [gwIdx, setGwIdx] = useState(0);
  const [gwHints, setGwHints] = useState(0);
  const [gwInput, setGwInput] = useState("");

  const [matching, setMatching] = useState<WordMatchingChallenge | null>(null);
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});

  const [sentences, setSentences] = useState<SentenceBuilderChallenge[]>([]);
  const [sbIdx, setSbIdx] = useState(0);
  const [sbPlaced, setSbPlaced] = useState<string[]>([]);
  const [sbPool, setSbPool] = useState<string[]>([]);

  const [blanks, setBlanks] = useState<FillInTheBlankChallenge[]>([]);
  const [blIdx, setBlIdx] = useState(0);
  const [blChoice, setBlChoice] = useState("");

  useEffect(() => {
    async function loadAll() {
      try {
        setLoading(true);
        const [sc, gw, wm, sb, fb] = await Promise.all([
          getWordScrambleGames(),
          getGuessWordGames(),
          getWordMatchingGame(),
          getSentenceBuilderGames(),
          getFillInTheBlanksGames(),
        ]);
        setScrambles(sc);
        setGuesses(gw);
        setMatching(wm);
        setSentences(sb);
        if (sb.length > 0) setSbPool([...sb[0].scrambledWords]);
        setBlanks(fb);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  function openGame(gameId: GameId) {
    setSelectedGame(gameId);
    setResult(null);
  }

  function backToGames() {
    setSelectedGame(null);
    setResult(null);
  }

  async function handleSubmit(payload: Parameters<typeof submitGameAnswer>[0]) {
    setSubmitting(true);
    setResult(null);
    try {
      const res = await submitGameAnswer(payload);
      setResult(res);
      if (res.pointsEarned > 0) {
        setSessionScore((prev) => prev + res.pointsEarned);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to submit answer.";
      setResult({
        isCorrect: false,
        pointsEarned: 0,
        totalPoints: 0,
        currentStreak: 0,
        longestStreak: 0,
        playedToday: 0,
        dailyLimit: 0,
        limitReached: false,
        newBadgesUnlocked: [],
        message,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      className="min-h-screen w-full overflow-x-hidden px-4 py-5 sm:p-6 lg:p-8"
      style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}
    >
      <div className="mx-auto w-full max-w-5xl space-y-5">
        {/* Header */}
        <header
          className="rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="flex items-start gap-3 min-w-0">
            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                aria-label="Open navigation menu"
                className="lg:hidden shrink-0 rounded-xl border p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center transition hover:opacity-80"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--border)",
                }}
              >
                <Menu size={20} />
              </button>
            )}
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
                <Gamepad2 className="w-6 h-6 shrink-0" style={{ color: "var(--accent)" }} />
                <span>English Learning Games</span>
              </h1>
              <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
                Improve your English vocabulary and grammar through interactive games.
              </p>
            </div>
          </div>

          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold shrink-0"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
            }}
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            Session Score: {sessionScore} pts
          </span>
        </header>

        {/* Card-Based Game Selection OR Dedicated Gameplay View */}
        {loading ? (
          <div
            className="rounded-2xl border p-8 text-center text-sm"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--text-secondary)",
            }}
          >
            Loading games...
          </div>
        ) : !selectedGame ? (
          /* Game Selection Grid: 1 col mobile, 2 cols tablet, 3 cols desktop */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {GAME_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.id}
                  className="w-full min-w-0 rounded-2xl border p-5 flex flex-col justify-between gap-4 shadow-2xs transition-all hover:shadow-sm"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${card.accentClass}`}
                      >
                        <Icon size={22} />
                      </div>
                      <span
                        className="text-[11px] font-bold px-2.5 py-1 rounded-full border"
                        style={{
                          backgroundColor: "var(--surface-secondary)",
                          borderColor: "var(--border)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {card.difficulty}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold">{card.title}</h2>
                      <p
                        className="text-xs sm:text-sm mt-1 leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {card.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openGame(card.id)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.99] cursor-pointer"
                    style={{
                      backgroundColor: "var(--btn-primary)",
                      color: "var(--btn-text)",
                    }}
                  >
                    Play Game
                    <ArrowRight size={15} />
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          /* Dedicated Gameplay View */
          <div className="space-y-4">
            <button
              type="button"
              onClick={backToGames}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold transition hover:opacity-80 cursor-pointer"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <ArrowLeft size={16} /> Back to Games
            </button>

            <section
              className="w-full min-w-0 rounded-2xl sm:rounded-3xl border p-4 sm:p-6 space-y-5 shadow-2xs"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              {/* 1. WORD SCRAMBLE */}
              {selectedGame === "WordScramble" && scrambles[scIdx] && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold">Word Scramble</h2>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        Question {scIdx + 1} of {scrambles.length}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: "var(--surface-secondary)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <Trophy className="w-3.5 h-3.5 text-amber-500" />
                        Score: {sessionScore}
                      </span>
                      <span className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-3 py-1 text-xs font-bold">
                        +{scrambles[scIdx].points} pts
                      </span>
                    </div>
                  </div>

                  <div
                    className="rounded-2xl border p-5 sm:p-6 text-center space-y-3"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                      {scrambles[scIdx].scrambledWord.split("").map((ch, idx) => (
                        <span
                          key={idx}
                          className="w-9 h-10 sm:w-11 sm:h-12 rounded-xl border flex items-center justify-center text-lg sm:text-xl font-black shadow-2xs"
                          style={{
                            backgroundColor: "var(--surface)",
                            borderColor: "var(--border)",
                          }}
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>Hint:</strong>{" "}
                      {scrambles[scIdx].hint}
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSubmit({
                        gameType: "WordScramble",
                        challengeId: scrambles[scIdx].id,
                        answer: scInput,
                      });
                    }}
                    className="space-y-3"
                  >
                    <input
                      value={scInput}
                      onChange={(e) => setScInput(e.target.value)}
                      placeholder={`Type the ${scrambles[scIdx].letterCount}-letter word...`}
                      aria-label="Your unscrambled word"
                      className="w-full min-h-[46px] rounded-xl border px-4 py-2.5 text-sm sm:text-base uppercase font-semibold outline-none focus:ring-2 focus:ring-blue-500/30"
                      style={{
                        backgroundColor: "var(--input-bg)",
                        borderColor: "var(--border)",
                      }}
                    />
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="submit"
                        disabled={submitting || !scInput.trim()}
                        className="w-full sm:flex-1 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-40 cursor-pointer"
                        style={{
                          backgroundColor: "var(--btn-primary)",
                          color: "var(--btn-text)",
                        }}
                      >
                        {submitting ? "Checking..." : "Check Answer"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScIdx((scIdx + 1) % scrambles.length);
                          setScInput("");
                          setResult(null);
                        }}
                        className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                        style={{
                          backgroundColor: "var(--surface-secondary)",
                          borderColor: "var(--border)",
                        }}
                      >
                        Next <ArrowRight size={15} />
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* 2. GUESS THE WORD */}
              {selectedGame === "GuessWord" && guesses[gwIdx] && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold">Guess the Word</h2>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        Question {gwIdx + 1} of {guesses.length}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-3 py-1 text-xs font-bold">
                      Max +{guesses[gwIdx].basePoints} pts
                    </span>
                  </div>

                  <div
                    className="rounded-2xl border p-4 sm:p-5 space-y-2"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                      {guesses[gwIdx].partOfSpeech} • {guesses[gwIdx].letterCount} letters
                    </p>
                    <p className="text-sm sm:text-base font-semibold leading-relaxed">
                      &ldquo;{guesses[gwIdx].definition}&rdquo;
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase" style={{ color: "var(--text-secondary)" }}>
                        Clues ({gwHints}/{guesses[gwIdx].clues.length})
                      </span>
                      {gwHints < guesses[gwIdx].clues.length && (
                        <button
                          type="button"
                          onClick={() => setGwHints(gwHints + 1)}
                          className="text-xs font-bold hover:underline min-h-[36px] px-2 cursor-pointer"
                          style={{ color: "var(--link)" }}
                        >
                          + Reveal Clue (-10 pts)
                        </button>
                      )}
                    </div>
                    {guesses[gwIdx].clues.slice(0, gwHints).map((c, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <HelpCircle size={16} className="shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSubmit({
                        gameType: "GuessWord",
                        challengeId: guesses[gwIdx].id,
                        answer: gwInput,
                        hintsUsed: gwHints,
                      });
                    }}
                    className="space-y-3"
                  >
                    <input
                      value={gwInput}
                      onChange={(e) => setGwInput(e.target.value)}
                      placeholder="Type your guess..."
                      aria-label="Your word guess"
                      className="w-full min-h-[46px] rounded-xl border px-4 py-2.5 text-sm sm:text-base uppercase font-semibold outline-none focus:ring-2 focus:ring-blue-500/30"
                      style={{
                        backgroundColor: "var(--input-bg)",
                        borderColor: "var(--border)",
                      }}
                    />
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="submit"
                        disabled={submitting || !gwInput.trim()}
                        className="w-full sm:flex-1 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-40 cursor-pointer"
                        style={{
                          backgroundColor: "var(--btn-primary)",
                          color: "var(--btn-text)",
                        }}
                      >
                        {submitting ? "Submitting..." : "Submit Guess"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGwIdx((gwIdx + 1) % guesses.length);
                          setGwInput("");
                          setGwHints(0);
                          setResult(null);
                        }}
                        className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-1.5 transition hover:opacity-80 cursor-pointer"
                        style={{
                          backgroundColor: "var(--surface-secondary)",
                          borderColor: "var(--border)",
                        }}
                      >
                        Next <ArrowRight size={15} />
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* 3. MATCH MEANING */}
              {selectedGame === "WordMatching" && matching && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold">Match Meaning</h2>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        Pair each word with its definition
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-3 py-1 text-xs font-bold">
                      +{matching.pointsPerMatch} pts / match
                    </span>
                  </div>

                  <div className="space-y-3">
                    {matching.words.map((word) => (
                      <div
                        key={word}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3.5 rounded-2xl border"
                        style={{
                          backgroundColor: "var(--surface-secondary)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <div className="sm:col-span-4 font-extrabold text-sm sm:text-base">
                          {word}
                        </div>
                        <div className="sm:col-span-8">
                          <select
                            value={matchSelections[word] || ""}
                            onChange={(e) =>
                              setMatchSelections({ ...matchSelections, [word]: e.target.value })
                            }
                            aria-label={`Meaning for ${word}`}
                            className="w-full min-h-[44px] rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none"
                            style={{
                              backgroundColor: "var(--input-bg)",
                              borderColor: "var(--border)",
                            }}
                          >
                            <option value="">Select matching meaning...</option>
                            {matching.meanings.map((m, i) => (
                              <option key={i} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleSubmit({
                        gameType: "WordMatching",
                        challengeId: matching.id,
                        matches: matchSelections,
                      })
                    }
                    disabled={submitting}
                    className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-40 cursor-pointer"
                    style={{
                      backgroundColor: "var(--btn-primary)",
                      color: "var(--btn-text)",
                    }}
                  >
                    {submitting ? "Verifying..." : "Verify Matches"}
                  </button>
                </div>
              )}

              {/* 4. SENTENCE ORDER */}
              {selectedGame === "SentenceBuilder" && sentences[sbIdx] && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold">Sentence Order</h2>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        {sentences[sbIdx].theme} • Question {sbIdx + 1} of {sentences.length}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSbPlaced([]);
                        setSbPool([...sentences[sbIdx].scrambledWords]);
                        setResult(null);
                      }}
                      className="min-h-[38px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: "var(--surface-secondary)",
                        borderColor: "var(--border)",
                      }}
                    >
                      <RotateCcw size={13} /> Reset
                    </button>
                  </div>

                  <div
                    className="min-h-20 p-3.5 rounded-2xl border flex flex-wrap gap-2 items-start"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--border)",
                    }}
                  >
                    {sbPlaced.length === 0 ? (
                      <span className="text-xs sm:text-sm italic" style={{ color: "var(--text-secondary)" }}>
                        Tap words below in the right order...
                      </span>
                    ) : (
                      sbPlaced.map((w, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const next = [...sbPlaced];
                            next.splice(idx, 1);
                            setSbPlaced(next);
                            setSbPool([...sbPool, w]);
                          }}
                          className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold min-h-[38px] cursor-pointer"
                          style={{
                            backgroundColor: "var(--btn-primary)",
                            color: "var(--btn-text)",
                          }}
                        >
                          {w} ✕
                        </button>
                      ))
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {sbPool.map((w, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSbPlaced([...sbPlaced, w]);
                          const next = [...sbPool];
                          next.splice(idx, 1);
                          setSbPool(next);
                        }}
                        className="px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold min-h-[40px] cursor-pointer transition hover:opacity-80"
                        style={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                        }}
                      >
                        {w}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleSubmit({
                          gameType: "SentenceBuilder",
                          challengeId: sentences[sbIdx].id,
                          answer: sbPlaced.join(" "),
                        })
                      }
                      disabled={submitting || sbPlaced.length === 0}
                      className="w-full sm:flex-1 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-40 cursor-pointer"
                      style={{
                        backgroundColor: "var(--btn-primary)",
                        color: "var(--btn-text)",
                      }}
                    >
                      {submitting ? "Checking..." : "Verify Sentence"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (sbIdx + 1) % sentences.length;
                        setSbIdx(next);
                        setSbPlaced([]);
                        setSbPool([...sentences[next].scrambledWords]);
                        setResult(null);
                      }}
                      className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: "var(--surface-secondary)",
                        borderColor: "var(--border)",
                      }}
                    >
                      Next <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* 5. FILL IN BLANKS */}
              {selectedGame === "FillInTheBlanks" && blanks[blIdx] && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold">Fill in Blanks</h2>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        Question {blIdx + 1} of {blanks.length}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-3 py-1 text-xs font-bold">
                      +{blanks[blIdx].points} pts
                    </span>
                  </div>

                  <div
                    className="rounded-2xl border p-4 sm:p-5 space-y-2"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <p className="text-sm sm:text-base font-semibold leading-relaxed">
                      {blanks[blIdx].sentenceWithBlank}
                    </p>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                      Hint: {blanks[blIdx].hint}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {blanks[blIdx].options.map((opt) => {
                      const selected = blChoice === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setBlChoice(opt)}
                          className="p-3.5 rounded-xl border text-sm font-bold text-left sm:text-center min-h-[46px] transition cursor-pointer"
                          style={
                            selected
                              ? {
                                  backgroundColor: "var(--btn-primary)",
                                  borderColor: "var(--btn-primary)",
                                  color: "var(--btn-text)",
                                }
                              : {
                                  backgroundColor: "var(--surface)",
                                  borderColor: "var(--border)",
                                }
                          }
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleSubmit({
                          gameType: "FillInTheBlanks",
                          challengeId: blanks[blIdx].id,
                          answer: blChoice,
                        })
                      }
                      disabled={submitting || !blChoice}
                      className="w-full sm:flex-1 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-40 cursor-pointer"
                      style={{
                        backgroundColor: "var(--btn-primary)",
                        color: "var(--btn-text)",
                      }}
                    >
                      {submitting ? "Submitting..." : "Submit Answer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBlIdx((blIdx + 1) % blanks.length);
                        setBlChoice("");
                        setResult(null);
                      }}
                      className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: "var(--surface-secondary)",
                        borderColor: "var(--border)",
                      }}
                    >
                      Next <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* Server Validation Feedback */}
              {result && (
                <div
                  role="status"
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    result.isCorrect
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                      : "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400"
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-sm font-bold">
                    {result.isCorrect ? (
                      <CheckCircle2 size={18} className="shrink-0" />
                    ) : (
                      <XCircle size={18} className="shrink-0" />
                    )}
                    <span>{result.message}</span>
                  </div>
                  {result.totalPoints > 0 && (
                    <span className="text-xs font-extrabold">
                      Total: {result.totalPoints} pts • Streak: {result.currentStreak}d
                    </span>
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
