import {
  LayoutDashboard,
  BookOpen,
  MessageSquareQuote,
  Gamepad2,
  Lightbulb,
  Trophy,
  User as UserIcon,
  Bell,
  Shield,
  LogIn,
  LogOut,
  X,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getLoggedInUser, logoutUser, type LoginResponse } from "../services/authServices";
import { removeFcmToken } from "../services/fcmService";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/daily-words", label: "Daily Words", icon: BookOpen },
  { to: "/idioms", label: "Idioms & Phrases", icon: MessageSquareQuote },
  { to: "/games", label: "Games", icon: Gamepad2 },
  { to: "/knowledge", label: "Daily Knowledge", icon: Lightbulb },
  { to: "/progress", label: "My Progress", icon: Trophy },
  { to: "/profile", label: "Profile", icon: UserIcon },
  { to: "/notifications", label: "Notifications", icon: Bell },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [currentUser, setCurrentUser] = useState<LoginResponse | null>(getLoggedInUser);
  const navigate = useNavigate();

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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r p-5 transition-transform duration-300 overflow-y-auto ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text-primary)",
        }}
      >
        {/* Brand Header */}
        <div className="mb-7 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center border-2 border-indigo-400/70 shadow-sm bg-indigo-50 shrink-0">
              <img
                src="/novamind-logo.png"
                alt="Nest Mind"
                className="w-full h-full object-cover scale-105"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/mind web.png";
                }}
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
                Nest Mind
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                DAILY LEARNING
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition lg:hidden text-slate-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {isAdmin && (
            <div className="pt-4 mt-4 border-t" style={{ borderColor: "var(--border)" }}>
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                ADMINISTRATION
              </p>
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`
                }
              >
                <Shield size={18} />
                <span>Admin Studio</span>
              </NavLink>
            </div>
          )}
        </nav>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
          {currentUser ? (
            <div className="flex items-center justify-between rounded-xl border p-2.5" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-secondary)" }}>
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-indigo-600 text-white">
                  {currentUser.role?.[0]?.toUpperCase() || "U"}
                </div>
                <div className="truncate text-xs">
                  <p className="font-semibold truncate">{currentUser.role || "Learner"}</p>
                  <p className="text-[10px] text-slate-400">Active</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Log out"
                className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700"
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
