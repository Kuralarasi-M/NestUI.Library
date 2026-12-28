import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Menu, RefreshCw, Search, Shield, Trash2 } from "lucide-react";
import { getLoggedInUser } from "../services/authServices";
import {
  deleteAdminWord,
  getAdminWords,
  retryAdminWordFetch,
  updateAdminWord,
  type AdminVocabularyWord,
} from "../services/englishLearningService";

interface AdminAllWordsPageProps {
  onOpenMenu?: () => void;
}

export default function AdminAllWordsPage({ onOpenMenu }: AdminAllWordsPageProps) {
  const navigate = useNavigate();
  const user = getLoggedInUser();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [words, setWords] = useState<AdminVocabularyWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingTamilId, setEditingTamilId] = useState<number | null>(null);
  const [editingTamilVal, setEditingTamilVal] = useState("");

  async function loadWords(filter = statusFilter, query = search) {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await getAdminWords(filter, query);
      setWords(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWords().catch(() => setLoading(false));
  }, [statusFilter]);

  if (!isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
        <div className="rounded-3xl border p-8 text-center max-w-md" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <Shield className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold">Admin Access Required</h2>
          <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Only administrators can view all vocabulary words.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            {onOpenMenu && (
              <button onClick={onOpenMenu} className="lg:hidden p-2 rounded-xl border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                <Menu size={20} />
              </button>
            )}
            <button
              onClick={() => navigate("/admin")}
              className="px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <ArrowLeft size={14} /> Admin Studio
            </button>
            <h1 className="text-xl sm:text-2xl font-black">All Vocabulary Words ({words.length})</h1>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadWords();
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
            >
              <option value="All">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search word..."
                className="rounded-xl border pl-8 pr-3 py-2 text-xs"
                style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
              />
            </div>
            <button type="submit" className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-secondary)" }}>Loading vocabulary words...</p>
        ) : words.length === 0 ? (
          <div className="rounded-3xl border p-8 text-center text-sm" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
            No vocabulary words found.
          </div>
        ) : (
          <div className="space-y-2">
            {words.map((w) => (
              <div key={w.id} className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold">{w.word}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      w.fetchStatus === "Completed" ? "bg-emerald-500/15 text-emerald-500" :
                      w.fetchStatus === "Failed" ? "bg-rose-500/15 text-rose-500" : "bg-amber-500/15 text-amber-500"
                    }`}>
                      {w.fetchStatus} ({w.fetchAttempts}/5)
                    </span>
                    {w.isPublished && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500">Published</span>}
                  </div>
                  <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                    {w.meaning || w.lastFetchError || "Waiting for dictionary fetch..."}
                  </p>
                  {editingTamilId === w.id ? (
                    <div className="flex gap-2 mt-2">
                      <input value={editingTamilVal} onChange={(e) => setEditingTamilVal(e.target.value)} className="rounded-lg border px-2 py-1 text-xs" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
                      <button
                        onClick={async () => {
                          await updateAdminWord(w.id, { tamilMeaning: editingTamilVal });
                          setEditingTamilId(null);
                          loadWords();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 cursor-pointer" onClick={() => { setEditingTamilId(w.id); setEditingTamilVal(w.tamilMeaning || ""); }}>
                      Tamil: {w.tamilMeaning || "Click to add Tamil meaning"}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {w.fetchStatus !== "Completed" && (
                    <button
                      onClick={async () => { await retryAdminWordFetch(w.id); loadWords(); }}
                      className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <RefreshCw size={13} /> Retry Fetch
                    </button>
                  )}
                  <button
                    onClick={async () => { await updateAdminWord(w.id, { isActive: !w.isActive }); loadWords(); }}
                    className="px-3 py-1.5 rounded-xl border text-xs font-bold"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {w.isActive ? "Active" : "Inactive"}
                  </button>
                  <button onClick={async () => { await deleteAdminWord(w.id); loadWords(); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
