import { useEffect, useMemo, useState } from "react";
import {
  Lightbulb,
  Menu,
  CheckCircle2,
  Quote,
  Globe,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import {
  getAllKnowledge,
  markKnowledgeRead,
  type DailyKnowledgeItem,
} from "../services/knowledgeService";

interface DailyKnowledgePageProps {
  onOpenMenu?: () => void;
}

type KnowledgeCategoryKey = "DailyQuote" | "GeneralKnowledge" | "InterestingFact";

interface CategoryCardMeta {
  id: KnowledgeCategoryKey;
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconStyle: string;
}

const CATEGORY_CARDS: CategoryCardMeta[] = [
  {
    id: "DailyQuote",
    title: "Daily Quotes",
    description: "Today's inspiration.",
    icon: Quote,
    iconStyle: "bg-blue-500/10 text-blue-600 dark:text-sky-400",
  },
  {
    id: "GeneralKnowledge",
    title: "General Knowledge",
    description: "Two useful facts every day.",
    icon: Globe,
    iconStyle: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "InterestingFact",
    title: "Interesting Facts",
    description: "Discover something interesting.",
    icon: Sparkles,
    iconStyle: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  DailyQuote: "Daily Quote",
  GeneralKnowledge: "General Knowledge",
  InterestingFact: "Interesting Fact",
};

function getTodayReadStorageKey() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `nestmind_knowledge_read_${yyyy}-${mm}-${dd}`;
}

export default function DailyKnowledgePage({ onOpenMenu }: DailyKnowledgePageProps) {
  const [allItems, setAllItems] = useState<DailyKnowledgeItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategoryKey>("DailyQuote");
  const [readIds, setReadIds] = useState<Set<number>>(() => {
    try {
      const raw = localStorage.getItem(getTodayReadStorageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set<number>(parsed);
      }
    } catch {
      // ignore storage errors
    }
    return new Set<number>();
  });
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getAllKnowledge("All");
        setAllItems(data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const countsByCategory = useMemo(() => {
    const counts: Record<KnowledgeCategoryKey, number> = {
      DailyQuote: 0,
      GeneralKnowledge: 0,
      InterestingFact: 0,
    };
    for (const item of allItems) {
      if (item.category in counts) {
        counts[item.category as KnowledgeCategoryKey] += 1;
      }
    }
    return counts;
  }, [allItems]);

  const visibleItems = useMemo(
    () => allItems.filter((item) => item.category === selectedCategory),
    [allItems, selectedCategory]
  );

  async function handleMarkRead(id: number) {
    if (readIds.has(id)) return;
    try {
      setMarkingId(id);
      await markKnowledgeRead(id);
      setReadIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        try {
          localStorage.setItem(getTodayReadStorageKey(), JSON.stringify(Array.from(next)));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    } catch (err) {
      console.error(err);
    } finally {
      setMarkingId(null);
    }
  }

  return (
    <main
      className="min-h-screen w-full overflow-x-hidden px-4 py-5 sm:p-6 lg:p-8"
      style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}
    >
      <div className="mx-auto w-full max-w-5xl space-y-6">
        {/* Header */}
        <header
          className="rounded-2xl border p-4 sm:p-5 shadow-2xs"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="flex items-start gap-3 min-w-0">
            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                aria-label="Open navigation menu"
                className="lg:hidden shrink-0 rounded-xl border p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center transition hover:opacity-80"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--border)",
                }}
              >
                <Menu size={20} />
              </button>
            )}
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
                <Lightbulb className="w-6 h-6 text-amber-500 shrink-0" />
                <span>Daily Quotes &amp; Knowledge</span>
              </h1>
              <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
                Choose a category card below to read today&apos;s quotes, knowledge, and facts.
              </p>
            </div>
          </div>
        </header>

        {/* Category Cards (1 col mobile, 3 cols tablet/desktop) */}
        <section aria-label="Knowledge categories" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            const count = countsByCategory[cat.id];

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full min-w-0 text-left rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer active:scale-[0.99] ${
                  isSelected ? "ring-2 shadow-sm" : "shadow-2xs hover:shadow-sm"
                }`}
                style={{
                  backgroundColor: isSelected ? "var(--surface)" : "var(--surface-secondary)",
                  borderColor: isSelected ? "var(--accent)" : "var(--border)",
                  ...(isSelected ? { boxShadow: "0 4px 14px rgba(0, 71, 171, 0.12)" } : {}),
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${cat.iconStyle}`}>
                      <Icon size={22} />
                    </div>
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-full border"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold">{cat.title}</h2>
                    <p className="text-xs sm:text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center justify-between text-xs font-bold pt-2 border-t"
                  style={{
                    borderColor: "var(--border)",
                    color: isSelected ? "var(--accent)" : "var(--text-secondary)",
                  }}
                >
                  <span>{isSelected ? "Viewing Content" : "View Content"}</span>
                  <ArrowRight size={15} />
                </div>
              </button>
            );
          })}
        </section>

        {/* Selected Category Content Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-extrabold">
              {CATEGORY_CARDS.find((c) => c.id === selectedCategory)?.title}
            </h2>
            <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              {visibleItems.length} available
            </span>
          </div>

          {loading ? (
            <div
              className="rounded-2xl border p-8 text-center text-sm"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              Loading content...
            </div>
          ) : visibleItems.length === 0 ? (
            <div
              className="rounded-2xl border p-8 text-center text-sm"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              No content available in this category today.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {visibleItems.map((item) => {
                const isRead = readIds.has(item.id);
                const isQuote = item.category === "DailyQuote";
                const badgeLabel = CATEGORY_LABELS[item.category] || item.category;

                return (
                  <article
                    key={item.id}
                    className={`w-full min-w-0 rounded-2xl border p-5 flex flex-col justify-between gap-4 shadow-2xs transition-all ${
                      isQuote ? "border-l-4" : ""
                    }`}
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      ...(isQuote ? { borderLeftColor: "var(--accent)" } : {}),
                    }}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            isQuote
                              ? "bg-blue-500/10 text-blue-700 dark:text-sky-300"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {isQuote && <Quote size={12} />}
                          {badgeLabel}
                        </span>

                        {isRead && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 size={14} /> Read
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold leading-snug break-words">
                        {item.title}
                      </h3>

                      <p
                        className={`text-sm leading-relaxed break-words ${isQuote ? "italic" : ""}`}
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {item.content}
                      </p>
                    </div>

                    <div className="pt-1">
                      {isRead ? (
                        <div className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 size={16} />
                          Read
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(item.id)}
                          disabled={markingId === item.id}
                          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition hover:opacity-90 active:scale-[0.99] cursor-pointer"
                          style={{
                            backgroundColor: "var(--btn-primary)",
                            color: "var(--btn-text)",
                          }}
                        >
                          <CheckCircle2 size={16} />
                          {markingId === item.id ? "Saving..." : "Mark as Read"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
