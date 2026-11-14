import {
  BookOpen,
  LayoutDashboard,
  X,
  LogIn,
  LogOut,
  Send,
  Trophy,
  Gamepad2,
  Bookmark,
  Bell,
  Cpu,
  GraduationCap,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getLoggedInUser, logoutUser, type LoginResponse } from "../services/authServices";
import { removeFcmToken } from "../services/fcmService";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: any;
  badge?: "Existing" | "New" | "Later";
  end?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [currentUser, setCurrentUser] = useState<LoginResponse | null>(getLoggedInUser);
  const navigate = useNavigate();

  useEffect(() => {
    setCurrentUser(getLoggedInUser());
  }, [open]);

  const isAdmin = currentUser?.role?.toLowerCase() === "admin";

  const navigationSections: NavSection[] = [
    {
      title: "Main",
      items: [
        { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
        { to: "/discover", label: "Library", icon: BookOpen },
        { to: "/daily-tech", label: "Latest Tech Updates", icon: Cpu, badge: "New" },
      ],
    },
    {
      title: "Learning & Practice",
      items: [
        { to: "/daily-tamil", label: "English Learning", icon: GraduationCap },
        { to: "/games", label: "Games & Puzzles", icon: Gamepad2 },
      ],
    },
    {
      title: "Achievements & Library",
      items: [
        { to: "/leaderboard", label: "Leaderboard & Badges", icon: Trophy },
        { to: "/my-library", label: "My Library", icon: Bookmark },
        { to: "/notifications", label: "Notifications", icon: Bell },
      ],
    },
    ...(isAdmin
      ? [
          {
            title: "Admin Panel",
            items: [
              { to: "/admin/broadcast", label: "Send Broadcast", icon: Send },
            ],
          },
        ]
      : []),
  ];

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
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text-primary)",
        }}
      >
        <div className="mb-7 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center border-2 border-cyan-400/60 shadow-md bg-white dark:bg-slate-900 shrink-0">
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
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 bg-clip-text text-transparent dark:from-sky-400 dark:via-indigo-400 dark:to-cyan-300">
                NestBook
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Learning &amp; Games
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 hover:opacity-80 transition lg:hidden"
            style={{ color: "var(--text-secondary)" }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Organized Navigation Sections */}
        <div className="space-y-6">
          {navigationSections.map((section, sIdx) => (
            <div key={section.title + sIdx}>
              <p
                className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
              >
                {section.title}
              </p>

              <nav className="space-y-1">
                {section.items.map((item, idx) => {
                  const { to, label, icon: Icon, badge, end } = item;
                  return (
                    <NavLink
                      key={to + label + idx}
                      to={to}
                      end={end}
                      onClick={onClose}
                      style={({ isActive }) =>
                        isActive
                          ? {
                              backgroundColor: "var(--btn-primary)",
                              color: "var(--btn-text)",
                            }
                          : {}
                      }
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                          isActive
                            ? "shadow-sm font-semibold"
                            : "hover:opacity-90 hover:bg-slate-500/10"
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={18} />
                        <span>{label}</span>
                      </div>
                      {badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase ${
                            badge === "New"
                              ? "bg-sky-500/20 text-sky-400"
                              : "text-slate-400"
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-3 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
          <div
            className="rounded-xl p-3 border"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
            }}
          >
            <BookOpen
              className="mb-1.5"
              size={18}
              style={{ color: "var(--accent)" }}
            />
            <p className="text-xs font-semibold">Public Domain Library</p>
            <p
              className="mt-0.5 text-[11px] leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Non-copyright books and open interactive practice.
            </p>
          </div>

          {currentUser ? (
            <div
              className="flex items-center justify-between rounded-xl border p-2.5"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: "var(--btn-primary)",
                    color: "var(--btn-text)",
                  }}
                >
                  {currentUser.role?.[0]?.toUpperCase() || "U"}
                </div>
                <div className="truncate text-xs">
                  <p className="font-semibold truncate">{currentUser.role || "Member"}</p>
                  <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>Active</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Log out"
                className="rounded-lg p-1.5 hover:opacity-80 transition"
                style={{ color: "var(--text-secondary)" }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition hover:opacity-90"
              style={{
                backgroundColor: "var(--btn-primary)",
                color: "var(--btn-text)",
              }}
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
