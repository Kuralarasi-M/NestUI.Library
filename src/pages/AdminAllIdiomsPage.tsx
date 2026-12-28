import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Menu, Search, Shield, Trash2 } from "lucide-react";
import { getLoggedInUser } from "../services/authServices";
import { deleteIdiom, getAdminIdioms, type IdiomPhrase } from "../services/idiomsService";

interface AdminAllIdiomsPageProps {
  onOpenMenu?: () => void;
}

export default function AdminAllIdiomsPage({ onOpenMenu }: AdminAllIdiomsPageProps) {
  const navigate = useNavigate();
  const user = getLoggedInUser();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [idioms, setIdioms] = useState<IdiomPhrase[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function loadIdioms() {
    if (!isAdmin) return;
    setLoading(true);
    try {
      setIdioms(await getAdminIdioms());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIdioms().catch(() => setLoading(false));
  }, []);

  if (!isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
        <div className="rounded-3xl border p-8 text-center max-w-md" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <Shield className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold">Admin Access Required</h2>
          <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Only administrators can view all idioms.</p>
        </div>
      </main>
    );
  }

  const filtered = idioms.filter((i) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      i.phrase.toLowerCase().includes(q) ||
      i.englishMeaning.toLowerCase().includes(q) ||
      (i.tamilMeaning && i.tamilMeaning.toLowerCase().includes(q))
    );
  });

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
            <h1 className="text-xl sm:text-2xl font-black">All Idioms &amp; Phrases ({filtered.length})</h1>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search idioms..."
              className="rounded-xl border pl-8 pr-3 py-2 text-xs"
              style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-secondary)" }}>Loading idioms...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border p-8 text-center text-sm" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
            No idioms found.
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((i) => (
              <div key={i.id} className="rounded-2xl border p-4 flex items-start justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">{i.phrase}</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-500">
                      {i.difficulty}
                    </span>
                  </div>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{i.englishMeaning}</p>
                  {i.tamilMeaning && (
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{i.tamilMeaning}</p>
                  )}
                  {i.exampleSentence && (
                    <p className="text-xs italic" style={{ color: "var(--text-secondary)" }}>&ldquo;{i.exampleSentence}&rdquo;</p>
                  )}
                </div>
                <button onClick={async () => { await deleteIdiom(i.id); loadIdioms(); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl shrink-0">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
