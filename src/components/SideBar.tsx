import {
  BookOpen,
  LayoutDashboard,
  X,
  LogIn,
  LogOut,
  Trophy,
  Gamepad2,
  Bookmark,
  Bell,
  Cpu,
  GraduationCap,
  Sparkles,
  Shield,
  ChevronDown,
} from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { getLoggedInUser, logoutUser, type LoginResponse } from "../services/authServices";
import { removeFcmToken } from "../services/fcmService";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [currentUser, setCurrentUser] = useState<LoginResponse | null>(getLoggedInUser);
  const [learningOpen, setLearningOpen] = useState(true);
  const [gamesOpen, setGamesOpen] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setCurrentUser(getLoggedInUser());
  }, [open]);

  const isAdmin = currentUser?.role?.toLowerCase() === "admin";

  function handleLogout() {
    if (currentUser?.userId) {
      removeFcmToken(currentUser.userId).catch(() => {});
    }
    logoutUser();
    setCurrentUser(null);
    navigate("/login");
  }

  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col
          border-r p-5 transition-transform duration-300 overflow-y-auto
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0`}
        style={{
          backgroundColor: "#FFFFFF",
          borderColor: "#E4EAF3",
          color: "#34415D",
        }}
      >
        {/* Brand Header */}
        <div className="mb-7 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center border-2 border-cyan-400/80 shadow-sm bg-sky-50 shrink-0">
              <img
                src="/novamind-logo.png"
                alt="NestBook"
                className="w-full h-full object-cover scale-105"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/mind web.png";
                }}
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-extrabold tracking-tight text-blue-700">
                NestBook
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                LEARNING &amp; GAMES
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 hover:bg-slate-100 transition lg:hidden text-slate-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="space-y-6">
          {/* SECTION: MAIN */}
          <div>
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              MAIN
            </p>
            <nav className="space-y-1">
              <NavLink
                to="/"
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </div>
              </NavLink>

              <NavLink
                to="/discover"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <BookOpen size={18} />
                  <span>Browse Books</span>
                </div>
              </NavLink>

              <NavLink
                to="/daily-tech"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Cpu size={18} />
                  <span>Latest Tech Updates</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase bg-sky-100 text-sky-700">
                  New
                </span>
              </NavLink>
            </nav>
          </div>

          {/* SECTION: LEARNING & PRACTICE */}
          <div>
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              LEARNING &amp; PRACTICE
            </p>
            <div className="space-y-1">
              {/* English Learning dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setLearningOpen(!learningOpen)}
                  className="w-full flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <GraduationCap size={18} />
                    <span>English Learning</span>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`transition-transform text-slate-400 ${learningOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {learningOpen && (
                  <div className="pl-9 pr-2 py-1 space-y-1">
                    <NavLink
                      to="/daily-tamil"
                      onClick={onClose}
                      className={({ isActive }) =>
                        `block py-1.5 px-2.5 rounded-lg text-xs font-medium transition ${
                          isActive
                            ? "bg-blue-50 text-blue-700 font-bold"
                            : "text-slate-500 hover:text-slate-800"
                        }`
                      }
                    >
                      • Daily 5 Words
                    </NavLink>
                    <NavLink
                      to="/daily-tamil?tab=match"
                      onClick={onClose}
                      className="block py-1.5 px-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 transition"
                    >
                      • Idioms &amp; Phrases
                    </NavLink>
                    <NavLink
                      to="/daily-tamil"
                      onClick={onClose}
                      className="block py-1.5 px-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 transition"
                    >
                      • Grammar Academy
                    </NavLink>
                  </div>
                )}
              </div>

              {/* Games & Puzzles dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setGamesOpen(!gamesOpen)}
                  className="w-full flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <Gamepad2 size={18} />
                    <span>Games &amp; Puzzles</span>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`transition-transform text-slate-400 ${gamesOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {gamesOpen && (
                  <div className="pl-9 pr-2 py-1 space-y-1">
                    <NavLink
                      to="/word-games"
                      onClick={onClose}
                      className={({ isActive }) =>
                        `block py-1.5 px-2.5 rounded-lg text-xs font-medium transition ${
                          isActive && location.search.includes("sentence")
                            ? "bg-blue-50 text-blue-700 font-bold"
                            : "text-slate-500 hover:text-slate-800"
                        }`
                      }
                    >
                      • Word Games (Scramble &amp; Guess)
                    </NavLink>
                    <NavLink
                      to="/word-games?tab=search"
                      onClick={onClose}
                      className="block py-1.5 px-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 transition"
                    >
                      • Word Search &amp; Crossword
                    </NavLink>
                    <NavLink
                      to="/word-games?tab=sentence"
                      onClick={onClose}
                      className="block py-1.5 px-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 transition"
                    >
                      • Grammar Games
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION: MY PROGRESS */}
          <div>
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              MY PROGRESS
            </p>
            <nav className="space-y-1">
              <NavLink
                to="/leaderboard"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Sparkles size={18} />
                  <span>My Progress</span>
                </div>
              </NavLink>

              <NavLink
                to="/leaderboard"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Trophy size={18} />
                  <span>Leaderboard</span>
                </div>
              </NavLink>

              <NavLink
                to="/leaderboard"
                onClick={onClose}
                className="flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                <div className="flex items-center gap-3">
                  <Trophy size={18} className="text-amber-500" />
                  <span>Badges &amp; Achievements</span>
                </div>
              </NavLink>
            </nav>
          </div>

          {/* SECTION: PERSONAL */}
          <div>
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              PERSONAL
            </p>
            <nav className="space-y-1">
              <NavLink
                to="/my-library"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Bookmark size={18} />
                  <span>My Library</span>
                </div>
              </NavLink>

              <NavLink
                to="/notifications"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Bell size={18} />
                  <span>Notifications</span>
                </div>
              </NavLink>
            </nav>
          </div>

          {/* SECTION: ADMINISTRATION */}
          {isAdmin && (
            <div>
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                ADMINISTRATION
              </p>
              <nav className="space-y-1">
                <NavLink
                  to="/admin/broadcast"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-600 text-white font-semibold"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Shield size={18} />
                    <span>Admin Panel</span>
                  </div>
                </NavLink>
              </nav>
            </div>
          )}
        </div>

        {/* Footer info & Logout */}
        <div className="mt-8 pt-4 border-t border-slate-100 space-y-3">
          {currentUser ? (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-blue-600 text-white">
                  {currentUser.role?.[0]?.toUpperCase() || "U"}
                </div>
                <div className="truncate text-xs">
                  <p className="font-semibold text-slate-800 truncate">{currentUser.role || "Member"}</p>
                  <p className="text-[10px] text-slate-400">Active</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Log out"
                className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold bg-blue-600 text-white shadow-sm transition hover:bg-blue-700"
            >
              <LogIn size={16} />
              Log In
            </NavLink>
          )}
        </div>
      </aside>
    </>
  );
}
