import { useEffect, useState } from "react";
import {
  Flame,
  Trophy,
  BookOpen,
  MessageSquareQuote,
  Gamepad2,
  Lightbulb,
  Menu,
  Bell,
  Moon,
  Sun,
  ArrowRight,
  CheckCircle2,
  Volume2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";
import { getLoggedInUser } from "../services/authServices";
import { getUnreadNotificationCount } from "../services/notificationService";
import { enablePushNotifications, isPushNotificationReady } from "../services/fcmService";
import { getUserProgressStats, type UserGamificationStats } from "../services/progressService";
import { getDailyWords, type DailyWord } from "../services/englishLearningService";
import { getTodayIdiom, type IdiomPhrase } from "../services/idiomsService";
import { getTodayKnowledge, type DailyKnowledgeItem } from "../services/knowledgeService";

interface DashboardProps {
  onOpenMenu: () => void;
}

export default function Dashboard({ onOpenMenu }: DashboardProps) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [stats, setStats] = useState<UserGamificationStats | null>(null);
  const [dailyWords, setDailyWords] = useState<DailyWord[]>([]);
  const [todayIdiom, setTodayIdiom] = useState<IdiomPhrase | null>(null);
  const [todayKnowledge, setTodayKnowledge] = useState<DailyKnowledgeItem | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pushReady, setPushReady] = useState(() => isPushNotificationReady());
  const [enablingPush, setEnablingPush] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [statsRes, wordsRes, idiomRes, knowledgeRes, unreadRes] = await Promise.all([
          getUserProgressStats().catch(() => null),
          getDailyWords().catch(() => ({ words: [] })),
          getTodayIdiom().catch(() => null),
          getTodayKnowledge().catch(() => []),
          getUnreadNotificationCount().catch(() => 0),
        ]);

        setStats(statsRes);
        setDailyWords(wordsRes.words || []);
        setTodayIdiom(idiomRes);
        setTodayKnowledge(knowledgeRes[0] || null);
        setUnreadCount(unreadRes);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  async function handleEnablePush() {
    const user = getLoggedInUser();
    if (!user?.userId) return;
    setEnablingPush(true);
    const res = await enablePushNotifications(user.userId, undefined, user.token);
    setEnablingPush(false);
    if (res.ok) setPushReady(true);
  }

  function speakWord(text: string) {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  }

  const learnedTodayCount = dailyWords.filter((w) => w.isLearned).length;

  return (
    <main className="min-h-screen" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-8"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMenu}
            aria-label="Open navigation"
            className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition lg:hidden"
          >
            <Menu size={22} />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
              Welcome back{stats?.name ? `, ${stats.name}` : ""}! 👋
            </h1>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Your daily English &amp; knowledge companion
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate("/notifications")}
            title="Notifications"
            className="relative rounded-xl border p-2.5 transition hover:opacity-80"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-xl border p-2.5 transition hover:opacity-80"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            {theme === "dark" ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-8">
        {!pushReady && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/90 dark:bg-indigo-950/30 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Bell size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
              <p className="text-xs sm:text-sm font-medium">
                Enable push notifications for daily word reminders &amp; streak alerts.
              </p>
            </div>
            <button
              onClick={handleEnablePush}
              disabled={enablingPush}
              className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {enablingPush ? "Enabling..." : "Enable"}
            </button>
          </div>
        )}

        {/* Streak & Learning Progress Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md flex items-center justify-between">
            <div>
              <p className="text-xs uppercase font-bold tracking-wider text-indigo-100">Current Streak</p>
              <p className="text-3xl font-black mt-1">{stats?.currentStreak ?? 0} Days</p>
              <p className="text-xs text-indigo-100 mt-1">Longest: {stats?.longestStreak ?? 0} days</p>
            </div>
            <Flame className="w-10 h-10 text-amber-300" />
          </div>

          <div className="rounded-2xl p-5 border shadow-xs flex items-center justify-between" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <div>
              <p className="text-xs uppercase font-bold tracking-wider" style={{ color: "var(--text-secondary)" }}>Total Points</p>
              <p className="text-3xl font-black mt-1 text-amber-500">{stats?.totalPoints ?? 0}</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                Today: {stats?.todayPointsEarned ?? 0}/{stats?.dailyPointsCap ?? 110} pts
                {stats?.dailyGoalCompleted ? " • Daily Goal ✓" : ""}
              </p>
            </div>
            <Trophy className="w-10 h-10 text-amber-500" />
          </div>

          <div
            onClick={() => navigate("/progress")}
            className="rounded-2xl p-5 border shadow-xs flex items-center justify-between cursor-pointer hover:opacity-90 transition"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div>
              <p className="text-xs uppercase font-bold tracking-wider" style={{ color: "var(--text-secondary)" }}>Learning Progress</p>
              <p className="text-2xl font-black mt-1">{stats?.learnedWordsCount ?? 0} Words</p>
              <p className="text-xs mt-1 text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1">
                {stats?.gamesPlayedCount ?? 0} games played • View Progress <ArrowRight size={12} />
              </p>
            </div>
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
        </div>

        {/* 1. Today's Learning (Main Priority) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Main Priority · Core Habit (50 pts)
              </p>
              <h2 className="text-xl font-black">Today&apos;s Learning</h2>
            </div>
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
              stats?.dailyGoalCompleted
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
            }`}>
              {stats?.dailyGoalCompleted
                ? "2 Words + 1 Idiom Complete (+15 bonus ✓)"
                : "Complete 2 Words + 1 Idiom for +15 bonus"}
            </span>
          </div>

          <section className="rounded-3xl border p-6 shadow-xs space-y-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-lg font-extrabold">2 Daily Words</h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold">
                  {learnedTodayCount}/{dailyWords.length} Learned · 20 pts
                </span>
              </div>
              <button
                onClick={() => navigate("/daily-words")}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Open Lesson <ArrowRight size={14} />
              </button>
            </div>

            {loading ? (
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Loading today&apos;s words...</p>
            ) : dailyWords.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                No daily words published yet. Admins can add words in Admin Studio.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dailyWords.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl border p-4 space-y-2"
                    style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-extrabold">{w.word}</span>
                      <button
                        onClick={() => speakWord(w.word)}
                        title="Listen"
                        className="p-1.5 rounded-lg hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                    {w.phonetic && (
                      <p className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
                        {w.phonetic} {w.partOfSpeech ? `• ${w.partOfSpeech}` : ""}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed line-clamp-2">{w.meaning}</p>
                    {w.tamilMeaning && (
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {w.tamilMeaning}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Idiom of the Day (Primary) */}
          <div className="rounded-3xl border p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                <MessageSquareQuote size={16} /> Idiom of the Day · 15 pts
                {stats?.todayIdiomPracticed && (
                  <span className="rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[10px]">
                    Practiced ✓
                  </span>
                )}
              </div>
              {todayIdiom ? (
                <>
                  <h3 className="text-lg font-extrabold">&ldquo;{todayIdiom.phrase}&rdquo;</h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {todayIdiom.englishMeaning}
                  </p>
                  {todayIdiom.tamilMeaning && (
                    <p className="text-xs font-semibold text-purple-600 dark:text-purple-300">
                      {todayIdiom.tamilMeaning}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>No idiom available today.</p>
              )}
            </div>
            <button
              onClick={() => navigate("/idioms")}
              className="shrink-0 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-700 transition flex items-center gap-1.5"
            >
              Practice Idiom <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* 2. Additional Learning */}
        <div className="rounded-3xl border p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Lightbulb size={16} /> Additional Learning · Daily Knowledge (+5 pts/item, up to 10 pts)
            </div>
            {todayKnowledge ? (
              <>
                <h3 className="text-base font-extrabold">{todayKnowledge.title}</h3>
                <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                  {todayKnowledge.content}
                </p>
              </>
            ) : (
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Short facts, quotes, and useful English information.</p>
            )}
          </div>
          <button
            onClick={() => navigate("/knowledge")}
            className="shrink-0 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
          >
            Explore Daily Knowledge <ArrowRight size={14} />
          </button>
        </div>

        {/* 3. Play & Practice */}
        <section
          className="rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ background: "linear-gradient(135deg, #4F46E5 0%, #0EA5E9 100%)" }}
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-100">
              <Gamepad2 size={16} /> Play &amp; Practice (Up to 50 pts/day)
            </div>
            <h2 className="text-2xl font-black">Daily Mini Games</h2>
            <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
              Practice your vocabulary with Match Meaning (15 pts), Guess the Word (15 pts), and Sentence Order (20 pts).
            </p>
          </div>
          <button
            onClick={() => navigate("/games")}
            className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-indigo-700 shadow-md hover:bg-slate-50 transition flex items-center gap-2"
          >
            Play Games <ArrowRight size={16} />
          </button>
        </section>
      </div>
    </main>
  );
}
