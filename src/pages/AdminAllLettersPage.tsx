import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Menu, Search, Shield, Trash2 } from "lucide-react";
import { getLoggedInUser } from "../services/authServices";
import { deleteLetterLesson, getAdminLetters, type LetterLesson } from "../services/lettersService";

interface AdminAllLettersPageProps {
  onOpenMenu?: () => void;
}

export default function AdminAllLettersPage({ onOpenMenu }: AdminAllLettersPageProps) {
  const navigate = useNavigate();
  const user = getLoggedInUser();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [letters, setLetters] = useState<LetterLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function loadLetters() {
    if (!isAdmin) return;
    setLoading(true);
    try {
      setLetters(await getAdminLetters());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLetters().catch(() => setLoading(false));
  }, []);

  if (!isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
        <div className="rounded-3xl border p-8 text-center max-w-md" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <Shield className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold">Admin Access Required</h2>
          <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Only administrators can view all letter lessons.</p>
        </div>
      </main>
    );
  }

  const filtered = letters.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.letter.toLowerCase().includes(q) ||
      l.exampleWords.toLowerCase().includes(q) ||
      l.explanation.toLowerCase().includes(q)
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
            <h1 className="text-xl sm:text-2xl font-black">All Letter Lessons ({filtered.length})</h1>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search letters..."
              className="rounded-xl border pl-8 pr-3 py-2 text-xs"
              style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-secondary)" }}>Loading letter lessons...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border p-8 text-center text-sm" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
            No letter lessons found.
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((l) => (
              <div key={l.id} className="rounded-2xl border p-4 flex items-start justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                <div className="space-y-1">
                  <p className="font-bold">Letter {l.letter} {l.pronunciation ? `(${l.pronunciation})` : ""}</p>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{l.exampleWords}</p>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{l.explanation}</p>
                </div>
                <button onClick={async () => { await deleteLetterLesson(l.id); loadLetters(); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl shrink-0">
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
