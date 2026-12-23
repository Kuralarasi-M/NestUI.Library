import { useEffect, useState } from "react";
import { User as UserIcon, Menu, Save, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getUserProgressStats, updateUserProfile, type UserGamificationStats } from "../services/progressService";
import { logoutUser } from "../services/authServices";

interface ProfilePageProps {
  onOpenMenu?: () => void;
}

export default function ProfilePage({ onOpenMenu }: ProfilePageProps) {
  const navigate = useNavigate();
  const [stats, setStats] = useState<UserGamificationStats | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getUserProgressStats()
      .then((res) => {
        setStats(res);
        setName(res.name);
      })
      .catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      await updateUserProfile(name.trim());
      setMessage("Profile updated!");
    } catch (err: any) {
      setMessage(err?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          {onOpenMenu && (
            <button onClick={onOpenMenu} className="lg:hidden p-2 rounded-xl border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <Menu size={20} />
            </button>
          )}
          <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
            <UserIcon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" /> Profile
          </h1>
        </div>

        <form onSubmit={handleSave} className="rounded-3xl border p-6 space-y-5 shadow-xs" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Display Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border px-4 py-2.5 text-sm outline-none"
              style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-bold uppercase" style={{ color: "var(--text-secondary)" }}>Email</p>
              <p className="font-medium mt-1">{stats?.email || "-"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase" style={{ color: "var(--text-secondary)" }}>Role</p>
              <p className="font-medium mt-1">{stats?.role || "User"}</p>
            </div>
          </div>

          {message && <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{message}</p>}

          <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: "var(--border)" }}>
            <button
              type="button"
              onClick={() => {
                logoutUser();
                navigate("/login");
              }}
              className="px-4 py-2 rounded-xl border text-xs font-bold text-rose-500 flex items-center gap-1.5 hover:bg-rose-500/10"
              style={{ borderColor: "var(--border)" }}
            >
              <LogOut size={15} /> Log Out
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save size={15} /> {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
