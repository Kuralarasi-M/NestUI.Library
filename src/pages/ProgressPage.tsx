import { useEffect, useState } from "react";
import { Trophy, Flame, Award, Menu, CheckCircle2, Lock } from "lucide-react";
import {
  getLeaderboard,
  getUserProgressStats,
  type LeaderboardEntry,
  type UserGamificationStats,
} from "../services/progressService";

interface ProgressPageProps {
  onOpenMenu?: () => void;
}

export default function ProgressPage({ onOpenMenu }: ProgressPageProps) {
  const [stats, setStats] = useState<UserGamificationStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [s, lb] = await Promise.all([
          getUserProgressStats().catch(() => null),
          getLeaderboard(50).catch(() => []),
        ]);
        setStats(s);
        setLeaderboard(lb);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          {onOpenMenu && (
            <button onClick={onOpenMenu} className="lg:hidden p-2 rounded-xl border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <Menu size={20} />
            </button>
          )}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
              <Trophy className="w-7 h-7 text-amber-500" /> My Progress &amp; Leaderboard
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              Track your Asia/Kolkata learning streak, earned badges, and community rankings.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-secondary)" }}>Loading progress...</p>
        ) : (
          <>
            {stats && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border p-5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-xs font-bold uppercase" style={{ color: "var(--text-secondary)" }}>Current Streak</p>
                  <p className="text-3xl font-black text-orange-500 mt-1 flex items-center gap-2">
                    <Flame className="w-6 h-6" /> {stats.currentStreak}d
                  </p>
                </div>
                <div className="rounded-2xl border p-5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-xs font-bold uppercase" style={{ color: "var(--text-secondary)" }}>Longest Streak</p>
                  <p className="text-3xl font-black mt-1">{stats.longestStreak}d</p>
                </div>
                <div className="rounded-2xl border p-5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-xs font-bold uppercase" style={{ color: "var(--text-secondary)" }}>Total Points</p>
                  <p className="text-3xl font-black text-amber-500 mt-1">{stats.totalPoints}</p>
                </div>
                <div className="rounded-2xl border p-5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-xs font-bold uppercase" style={{ color: "var(--text-secondary)" }}>Words / Games</p>
                  <p className="text-2xl font-black mt-1">{stats.learnedWordsCount} / {stats.gamesPlayedCount}</p>
                </div>
              </div>
            )}

            {/* Badges */}
            {stats && (
              <section className="rounded-3xl border p-6 space-y-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-500" /> Badges &amp; Achievements
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stats.badges.map((b) => (
                    <div
                      key={b.id}
                      className={`rounded-2xl border p-4 flex items-start gap-3 ${
                        b.isUnlocked ? "border-emerald-500/40 bg-emerald-500/5" : "opacity-65"
                      }`}
                      style={!b.isUnlocked ? { borderColor: "var(--border)" } : undefined}
                    >
                      {b.isUnlocked ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Lock className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-bold">{b.name}</p>
                        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{b.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Leaderboard */}
            <section className="rounded-3xl border p-6 space-y-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-lg font-extrabold">Top Learners</h2>
              <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                {leaderboard.map((entry, idx) => (
                  <div key={entry.userId} className="py-3 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-xs flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <p className="font-bold">{entry.name}</p>
                        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                          Streak: {entry.currentStreak}d (Best {entry.longestStreak}d) • {entry.badgeCount} badges
                        </p>
                      </div>
                    </div>
                    <span className="font-black text-amber-500">{entry.totalPoints} pts</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
