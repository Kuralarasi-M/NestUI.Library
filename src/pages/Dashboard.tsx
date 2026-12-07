import { useEffect, useState, useRef } from "react";
import {
  Search,
  Menu,
  Moon,
  Sun,
  Bell,
  CheckCircle,
} from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import {
  recordSearchQuery,
} from "../services/bookService";
import { getUnreadNotificationCount } from "../services/notificationService";
import { getLoggedInUser } from "../services/authServices";
import { enablePushNotifications, isPushNotificationReady } from "../services/fcmService";
import {
  getUserGamificationStats,
  type UserGamificationStats,
} from "../services/quizService";
import { useNavigate, useSearchParams } from "react-router-dom";

interface DashboardProps {
  onOpenMenu: () => void;
}

export default function Dashboard({ onOpenMenu }: DashboardProps) {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [, setLoading] = useState(true);
  const [search, setSearch] = useState(urlSearch);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [pushReady, setPushReady] = useState<boolean>(() => isPushNotificationReady());
  const [pushFeedback, setPushFeedback] = useState<string>("");
  const [enablingPush, setEnablingPush] = useState<boolean>(false);

  async function handleEnablePush() {
    const user = getLoggedInUser();
    if (!user?.userId) return;
    setEnablingPush(true);
    setPushFeedback("");
    const result = await enablePushNotifications(user.userId, undefined, user.token);
    setEnablingPush(false);
    if (result.ok) {
      setPushReady(true);
    } else {
      setPushFeedback(result.reason || "Could not enable push notifications.");
    }
  }

  // Gamification Stats
  const [gamification, setGamification] = useState<UserGamificationStats | null>(null);

  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const searchTimerRef = useRef<any>(null);

  useEffect(() => {
    if (urlSearch) {
      setSearch(urlSearch);
    }
  }, [urlSearch]);

  function handleSearchChange(text: string) {
    setSearch(text);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    if (text.trim().length >= 3) {
      searchTimerRef.current = setTimeout(() => {
        recordSearchQuery(text.trim());
      }, 1000);
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [notifCount, gamifData] = await Promise.all([
          getUnreadNotificationCount().catch(() => 0),
          getUserGamificationStats().catch(() => null),
        ]);

        setUnreadCount(notifCount);
        if (gamifData) {
          setGamification(gamifData);
        }
      } catch (err: any) {
        if (err?.message?.includes("Session expired") || err?.message?.includes("401")) {
          window.location.href = "/login";
          return;
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();

    const handleFcmReceived = () => {
      getUnreadNotificationCount().then(setUnreadCount).catch(() => {});
    };
    const handleFcmSynced = () => {
      setPushReady(isPushNotificationReady());
    };
    window.addEventListener("fcm-notification-received", handleFcmReceived);
    window.addEventListener("fcm-token-synced", handleFcmSynced);
    return () => {
      window.removeEventListener("fcm-notification-received", handleFcmReceived);
      window.removeEventListener("fcm-token-synced", handleFcmSynced);
    };
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/discover?q=${encodeURIComponent(search.trim())}`);
    }
  }

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: "#F4F7FC",
        color: "#17233F",
      }}
    >
      {/* Top Header matching SVG */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E6ECF4] bg-white px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3 flex-1 max-w-2xl">
          <button
            onClick={onOpenMenu}
            aria-label="Open navigation"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition lg:hidden"
          >
            <Menu size={22} />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search books, words, lessons and games..."
              className="w-full rounded-2xl border border-[#DCE5F1] bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 placeholder:text-slate-400 shadow-xs"
            />
          </form>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/notifications")}
            title="Notifications"
            className="relative rounded-2xl border border-[#DCE5F1] bg-white p-2.5 hover:bg-slate-50 transition shadow-xs text-slate-600"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-2xl border border-[#DCE5F1] bg-white p-2.5 hover:bg-slate-50 transition shadow-xs text-slate-600"
          >
            {theme === "dark" ? <Sun size={19} className="text-amber-500" /> : <Moon size={19} />}
          </button>

          {/* User Avatar Circle */}
          <div
            onClick={() => navigate("/my-library")}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-200 to-rose-200 border-2 border-white shadow-xs cursor-pointer flex items-center justify-center font-bold text-xs text-amber-900"
          >
            N
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-8">
        {!pushReady && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/90 px-4 py-3 text-slate-900 shadow-xs">
            <div className="flex items-start gap-2.5">
              <Bell size={18} className="mt-0.5 shrink-0 text-indigo-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Enable browser push notifications
                </p>
                <p className="text-xs text-slate-600">
                  {pushFeedback || "Tap Enable to receive welcome alerts, streaks, and updates on Mobile & Desktop Chrome."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleEnablePush}
              disabled={enablingPush}
              className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {enablingPush ? "Enabling..." : "Enable"}
            </button>
          </div>
        )}

        {/* 1. STREAK STRIP matching SVG */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:px-7 rounded-2xl bg-[#222D45] text-white shadow-md">
          <div className="flex flex-wrap items-center gap-6 sm:gap-8">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🔥</span>
              <div>
                <span className="font-extrabold text-base tracking-tight">
                  {gamification?.currentStreak || 3} Day Streak
                </span>
                <span className="text-xs text-slate-400 block sm:inline sm:ml-2">
                  Best: {gamification?.longestStreak || 5} days
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-amber-400 font-bold text-lg">★</span>
              <span className="font-extrabold text-base text-[#FFD35A] tracking-tight">
                {gamification?.totalPoints || 420} Points
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/leaderboard")}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#34425E] border border-[#52617F] text-[#E6ECF8] hover:bg-[#3d4e70] transition"
            >
              View Progress
            </button>
            <button
              onClick={() => navigate("/leaderboard")}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#3D355C] border border-[#7864B6] text-[#F6D56B] hover:bg-[#4a3f70] transition flex items-center gap-1.5 shadow-sm"
            >
              🏆 Leaderboard
            </button>
          </div>
        </div>

        {/* 2. HERO BANNER WITH GOALS matching SVG */}
        <div
          className="relative rounded-3xl p-6 sm:p-10 shadow-lg text-white overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #174FC4 0%, #3869E8 58%, #8B5CF6 100%)",
          }}
        >
          {/* Decorative faint background circles */}
          <div className="absolute -right-10 -top-10 w-80 h-80 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute right-40 -bottom-20 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-[#5AF0B4] animate-pulse" />
                TODAY'S GOAL
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Learn a little.<br />Achieve more!
              </h1>

              <p className="text-sm sm:text-base text-blue-100 max-w-lg leading-relaxed">
                Grow your English skills with quick lessons and fun challenges.
              </p>

              <div className="pt-2">
                <button
                  onClick={() => navigate("/daily-tamil")}
                  className="px-6 py-3 rounded-full bg-white text-[#174FC4] font-extrabold text-sm hover:bg-blue-50 transition shadow-md inline-flex items-center gap-2"
                >
                  Start Learning &rarr;
                </button>
              </div>
            </div>

            {/* Right Daily Progress Card matching SVG */}
            <div className="lg:col-span-5 bg-[#132E77]/60 backdrop-blur-md border border-white/20 rounded-2xl p-5 sm:p-6 text-white shadow-inner">
              <h3 className="font-bold text-base mb-4">Your daily progress</h3>

              <div className="flex items-center gap-6">
                {/* Circular Gauge */}
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-white/20"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#39D6AD]"
                      strokeDasharray="75, 100"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-lg font-black leading-none">75%</span>
                    <span className="text-[8px] font-bold tracking-wider text-blue-200 mt-0.5">COMPLETED</span>
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-2.5 text-xs font-semibold">
                  <div className="flex items-center gap-2 text-white">
                    <CheckCircle className="w-4 h-4 text-[#24C99A] fill-current" />
                    <span>Learn 5 daily words</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <span className="w-4 h-4 rounded-full border border-blue-200/60 shrink-0" />
                    <span>Try a word puzzle</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <span className="w-4 h-4 rounded-full border border-blue-200/60 shrink-0" />
                    <span>Read a quick lesson</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. TWO MAIN FEATURE PILLARS matching SVG (English Learning & Games & Puzzles) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pillar 1: English Learning (Teal/Emerald Gradient) */}
          <div
            className="rounded-3xl p-7 text-white shadow-md flex items-center justify-between relative overflow-hidden transition hover:scale-[1.01]"
            style={{
              background: "linear-gradient(135deg, #0DBF9B 0%, #087FCE 100%)",
            }}
          >
            <div className="space-y-2 max-w-sm relative z-10">
              <h2 className="text-2xl font-extrabold tracking-tight">English Learning</h2>
              <p className="text-xs text-[#E9FFFA] leading-relaxed">
                Learn new words, idioms and grammar.<br />
                Build confidence one lesson at a time.
              </p>
              <div className="pt-3">
                <button
                  onClick={() => navigate("/daily-tamil")}
                  className="px-5 py-2.5 rounded-full bg-white text-[#087F83] font-bold text-xs hover:bg-slate-50 transition shadow-sm inline-flex items-center gap-1.5"
                >
                  Explore Learning &rarr;
                </button>
              </div>
            </div>
            <div className="text-6xl sm:text-7xl shrink-0 opacity-90 select-none">
              📚
            </div>
          </div>

          {/* Pillar 2: Games & Puzzles (Orange/Rose Gradient) */}
          <div
            className="rounded-3xl p-7 text-white shadow-md flex items-center justify-between relative overflow-hidden transition hover:scale-[1.01]"
            style={{
              background: "linear-gradient(135deg, #FF9A3D 0%, #F05B91 100%)",
            }}
          >
            <div className="space-y-2 max-w-sm relative z-10">
              <h2 className="text-2xl font-extrabold tracking-tight">Games &amp; Puzzles</h2>
              <p className="text-xs text-[#FFF5EC] leading-relaxed">
                Play word games and solve fun puzzles.<br />
                Practise what you learn and earn points.
              </p>
              <div className="pt-3">
                <button
                  onClick={() => navigate("/games")}
                  className="px-5 py-2.5 rounded-full bg-white text-[#D45C53] font-bold text-xs hover:bg-slate-50 transition shadow-sm inline-flex items-center gap-1.5"
                >
                  Play Now &rarr;
                </button>
              </div>
            </div>
            <div className="text-6xl sm:text-7xl shrink-0 opacity-90 select-none">
              🎮
            </div>
          </div>
        </div>

        {/* 4. LOWER PANELS matching SVG (Continue Your Learning & Recent Activity) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Continue Your Learning (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-[#E3EAF5] shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#17233F]">Continue Your Learning</h3>
                <p className="text-xs text-[#8190A9] mt-0.5">Pick up where you left off.</p>
              </div>
              <button
                onClick={() => navigate("/daily-tamil")}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                View all &rarr;
              </button>
            </div>

            <div className="space-y-3">
              {/* Item 1 */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F9FD] border border-[#EBF1FA] hover:shadow-xs transition">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#E6F5FF] flex items-center justify-center text-lg shrink-0">
                    📖
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#263550]">Daily 5 Words</h4>
                    <p className="text-xs text-[#7B89A2]">Learn today&apos;s vocabulary • 5 min</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate("/daily-tamil")}
                  className="px-4 py-1.5 rounded-full bg-[#E6F0FF] text-[#2458B9] font-bold text-xs hover:bg-blue-200 transition"
                >
                  Continue &rarr;
                </button>
              </div>

              {/* Item 2 */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F9FD] border border-[#EBF1FA] hover:shadow-xs transition">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#F1E9FF] flex items-center justify-center text-lg shrink-0">
                    🧩
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#263550]">Word Search Challenge</h4>
                    <p className="text-xs text-[#7B89A2]">Find hidden words • Level 2</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate("/word-games?tab=search")}
                  className="px-4 py-1.5 rounded-full bg-[#F0E9FF] text-[#7551C8] font-bold text-xs hover:bg-purple-200 transition"
                >
                  Play now &rarr;
                </button>
              </div>

              {/* Item 3 */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F9FD] border border-[#EBF1FA] hover:shadow-xs transition">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#FFF1DE] flex items-center justify-center text-lg shrink-0">
                    ✍️
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#263550]">Grammar: Simple Present</h4>
                    <p className="text-xs text-[#7B89A2]">Continue your grammar lesson • 4 min</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate("/daily-tamil")}
                  className="px-4 py-1.5 rounded-full bg-[#FFF1DE] text-[#B86A1A] font-bold text-xs hover:bg-amber-200 transition"
                >
                  Resume &rarr;
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Your Recent Activity (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-[#E3EAF5] shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#17233F]">Your Recent Activity</h3>
              <button
                onClick={() => navigate("/leaderboard")}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                View all &rarr;
              </button>
            </div>

            <div className="divide-y divide-slate-100 space-y-3">
              {/* Activity 1 */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#E9EFFF] flex items-center justify-center text-base shrink-0">
                    📘
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#263550]">Daily 5 Words</h4>
                    <p className="text-[11px] text-[#7B89A2]">Completed • 5 of 5 words</p>
                  </div>
                </div>
                <span className="text-[11px] text-[#8A97AB] font-medium">Today</span>
              </div>

              {/* Activity 2 */}
              <div className="flex items-center justify-between pt-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#E7FAF4] flex items-center justify-center text-base shrink-0">
                    🎮
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#263550]">Word Scramble</h4>
                    <p className="text-[11px] text-[#7B89A2]">Score: 80% • Level 2</p>
                  </div>
                </div>
                <span className="text-[11px] text-[#8A97AB] font-medium">Yesterday</span>
              </div>

              {/* Activity 3 */}
              <div className="flex items-center justify-between pt-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#FFF4DE] flex items-center justify-center text-base shrink-0">
                    🏅
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#263550]">New Badge Earned</h4>
                    <p className="text-[11px] text-[#7B89A2]">Vocabulary Explorer</p>
                  </div>
                </div>
                <span className="text-[11px] text-[#8A97AB] font-medium">2 days ago</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F0F6FF] text-center text-xs font-semibold text-[#4267AE]">
              Small steps add up. Keep your streak alive!
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
