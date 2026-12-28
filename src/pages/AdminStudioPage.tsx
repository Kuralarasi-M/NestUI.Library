import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Menu, RefreshCw, Plus, Play, Send, Upload, ArrowRight } from "lucide-react";
import { getLoggedInUser } from "../services/authServices";
import {
  addAdminWord,
  bulkImportAdminWords,
  runDailyWordJob,
  regenerateTodayBatch,
  type BulkWordImportItem,
} from "../services/englishLearningService";
import { bulkImportAdminIdioms, createIdiom, type BulkIdiomImportItem } from "../services/idiomsService";
import { createLetterLesson } from "../services/lettersService";
import { createKnowledgeItem, syncTodayKnowledge, type KnowledgeCategory } from "../services/knowledgeService";
import { sendBroadcastNotification } from "../services/notificationService";

interface AdminStudioPageProps {
  onOpenMenu?: () => void;
}

type AdminTab = "words" | "idioms" | "letters" | "knowledge" | "broadcast";

export default function AdminStudioPage({ onOpenMenu }: AdminStudioPageProps) {
  const navigate = useNavigate();
  const user = getLoggedInUser();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [tab, setTab] = useState<AdminTab>("words");
  const [statusMsg, setStatusMsg] = useState("");

  // Words state
  const [newWord, setNewWord] = useState("");
  const [newWordTamil, setNewWordTamil] = useState("");
  const [newWordDiff, setNewWordDiff] = useState("Medium");
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkJsonText, setBulkJsonText] = useState("");
  const [bulkMarkCompleted, setBulkMarkCompleted] = useState(true);
  const [bulkImporting, setBulkImporting] = useState(false);

  // Idioms state
  const [idiomForm, setIdiomForm] = useState({ phrase: "", englishMeaning: "", tamilMeaning: "", exampleSentence: "", conversationUsage: "", difficulty: "Medium" });
  const [showBulkIdiomImport, setShowBulkIdiomImport] = useState(false);
  const [bulkIdiomJsonText, setBulkIdiomJsonText] = useState("");
  const [bulkIdiomImporting, setBulkIdiomImporting] = useState(false);

  // Letters state
  const [letterForm, setLetterForm] = useState({ letter: "", pronunciation: "", exampleWords: "", explanation: "", activityPrompt: "", activityAnswer: "", displayOrder: 1 });

  // Knowledge state
  const [knowledgeForm, setKnowledgeForm] = useState<{ title: string; content: string; category: KnowledgeCategory }>({ title: "", content: "", category: "DailyQuote" });

  // Broadcast state
  const [bcTitle, setBcTitle] = useState("");
  const [bcMsg, setBcMsg] = useState("");

  if (!isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
        <div className="rounded-3xl border p-8 text-center max-w-md" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <Shield className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold">Admin Access Required</h2>
          <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Only administrators can manage Nest Mind content.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 sm:p-8" style={{ backgroundColor: "var(--page-bg)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            {onOpenMenu && (
              <button onClick={onOpenMenu} className="lg:hidden p-2 rounded-xl border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                <Menu size={20} />
              </button>
            )}
            <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
              <Shield className="w-7 h-7 text-indigo-600 dark:text-indigo-400" /> Admin Studio
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={async () => {
                const res = await runDailyWordJob();
                setStatusMsg(`Job completed: fetched ${res.fetchedCount} words, batch ${res.batchDate} has ${res.publishedWordsCount} word(s).`);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-700"
            >
              <Play size={14} /> Run Dictionary &amp; Daily Batch Job
            </button>
            <button
              onClick={async () => {
                if (!window.confirm("Replace today's published words with 3 new words from your library?")) return;
                try {
                  const res = await regenerateTodayBatch();
                  const names = res.words.map((w) => w.word).join(", ");
                  setStatusMsg(`Replaced today's batch (${res.date}): ${names || "No eligible words left."}`);
                } catch (err: any) {
                  setStatusMsg(err?.message || "Failed to regenerate today's batch.");
                }
              }}
              className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-amber-700"
            >
              <RefreshCw size={14} /> Regenerate Today&apos;s Words
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="rounded-2xl border border-indigo-400/40 bg-indigo-500/10 px-4 py-3 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            {statusMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {(["words", "idioms", "letters", "knowledge", "broadcast"] as AdminTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize border transition ${
                tab === t ? "bg-indigo-600 text-white border-indigo-600" : ""
              }`}
              style={tab !== t ? { backgroundColor: "var(--surface)", borderColor: "var(--border)" } : undefined}
            >
              {t}
            </button>
          ))}
        </div>

        {/* WORDS TAB */}
        {tab === "words" && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newWord.trim()) return;
                try {
                  await addAdminWord({ word: newWord, tamilMeaning: newWordTamil, difficulty: newWordDiff, isActive: true });
                  setNewWord("");
                  setNewWordTamil("");
                  setStatusMsg("Word added as Pending for dictionary fetch.");
                } catch (err: any) {
                  setStatusMsg(err?.message || "Failed to add word.");
                }
              }}
              className="rounded-3xl border p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <input value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="English word *" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              <input value={newWordTamil} onChange={(e) => setNewWordTamil(e.target.value)} placeholder="Tamil meaning (optional)" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              <select value={newWordDiff} onChange={(e) => setNewWordDiff(e.target.value)} className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <button type="submit" className="rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 py-2.5">
                <Plus size={15} /> Add Word
              </button>
            </form>

            <div className="rounded-3xl border p-5 space-y-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold">Bulk Import Words (JSON)</h2>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    Supports arrays or categorized JSON objects with <code>word</code> and <code>definition</code>. Duplicates are skipped automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBulkImport((prev) => !prev)}
                  className="px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5"
                  style={{ borderColor: "var(--border)" }}
                >
                  <Upload size={14} /> {showBulkImport ? "Hide Importer" : "Open JSON Importer"}
                </button>
              </div>

              {showBulkImport && (
                <div className="space-y-3 pt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer" style={{ borderColor: "var(--border)" }}>
                      Choose .json file
                      <input
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setBulkJsonText(await file.text());
                        }}
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bulkMarkCompleted}
                        onChange={(e) => setBulkMarkCompleted(e.target.checked)}
                      />
                      Use JSON definitions immediately (ready for daily batches without dictionary API)
                    </label>
                  </div>

                  <textarea
                    rows={6}
                    value={bulkJsonText}
                    onChange={(e) => setBulkJsonText(e.target.value)}
                    placeholder='Paste JSON here, e.g. { "intermediate_everyday_words": [{ "word": "Abandon", "definition": "leave behind permanently" }] }'
                    className="w-full rounded-xl border p-3 text-xs font-mono"
                    style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
                  />

                  <button
                    type="button"
                    disabled={bulkImporting || !bulkJsonText.trim()}
                    onClick={async () => {
                      try {
                        setBulkImporting(true);
                        const parsed = JSON.parse(bulkJsonText);
                        const rawEntries: unknown[] = Array.isArray(parsed)
                          ? parsed
                          : Object.values(parsed).flatMap((val) => (Array.isArray(val) ? val : []));

                        const rawList: BulkWordImportItem[] = rawEntries
                          .map((entry) =>
                            typeof entry === "string"
                              ? { word: entry }
                              : (entry as BulkWordImportItem)
                          )
                          .filter((entry) => entry && typeof entry.word === "string" && entry.word.trim().length > 0);

                        if (rawList.length === 0) {
                          setStatusMsg("No word entries found in the provided JSON.");
                          return;
                        }

                        const res = await bulkImportAdminWords(rawList, bulkMarkCompleted);
                        setStatusMsg(
                          `Bulk import complete: ${res.addedCount} added, ${res.skippedDuplicateCount} duplicate(s) skipped, ${res.invalidCount} invalid.`
                        );
                        setBulkJsonText("");
                        setShowBulkImport(false);
                      } catch (err: any) {
                        setStatusMsg(err?.message || "Invalid JSON or import failed.");
                      } finally {
                        setBulkImporting(false);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {bulkImporting ? "Importing..." : "Import Words"}
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <div>
                <h2 className="text-sm font-bold">Manage All Vocabulary Words</h2>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  View, search, filter, edit Tamil meanings, retry dictionary fetches, or delete words on a dedicated page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/admin/words")}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700"
              >
                View All Words <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* IDIOMS TAB */}
        {tab === "idioms" && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await createIdiom({ ...idiomForm, isActive: true });
                setIdiomForm({ phrase: "", englishMeaning: "", tamilMeaning: "", exampleSentence: "", conversationUsage: "", difficulty: "Medium" });
                setStatusMsg("Idiom added.");
              }}
              className="rounded-3xl border p-5 space-y-3"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={idiomForm.phrase} onChange={(e) => setIdiomForm({ ...idiomForm, phrase: e.target.value })} placeholder="Idiom / Phrase *" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
                <input value={idiomForm.tamilMeaning} onChange={(e) => setIdiomForm({ ...idiomForm, tamilMeaning: e.target.value })} placeholder="Tamil meaning" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              </div>
              <input value={idiomForm.englishMeaning} onChange={(e) => setIdiomForm({ ...idiomForm, englishMeaning: e.target.value })} placeholder="Simple English meaning *" className="w-full rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              <input value={idiomForm.exampleSentence} onChange={(e) => setIdiomForm({ ...idiomForm, exampleSentence: e.target.value })} placeholder="Example sentence" className="w-full rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              <input value={idiomForm.conversationUsage} onChange={(e) => setIdiomForm({ ...idiomForm, conversationUsage: e.target.value })} placeholder="Conversation usage" className="w-full rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Add Idiom</button>
            </form>

            <div className="rounded-3xl border p-5 space-y-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold">Bulk Import Idioms (JSON)</h2>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    Supports arrays or categorized JSON objects with <code>phrase</code> and <code>englishMeaning</code> (or <code>meaning</code>/<code>definition</code>). Duplicates are skipped.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBulkIdiomImport((prev) => !prev)}
                  className="px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5"
                  style={{ borderColor: "var(--border)" }}
                >
                  <Upload size={14} /> {showBulkIdiomImport ? "Hide Importer" : "Open JSON Importer"}
                </button>
              </div>

              {showBulkIdiomImport && (
                <div className="space-y-3 pt-2">
                  <label className="inline-block px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer" style={{ borderColor: "var(--border)" }}>
                    Choose .json file
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setBulkIdiomJsonText(await file.text());
                      }}
                    />
                  </label>

                  <textarea
                    rows={6}
                    value={bulkIdiomJsonText}
                    onChange={(e) => setBulkIdiomJsonText(e.target.value)}
                    placeholder='Paste JSON here, e.g. [{ "phrase": "Break the ice", "englishMeaning": "To start a friendly conversation", "tamilMeaning": "...", "exampleSentence": "..." }]'
                    className="w-full rounded-xl border p-3 text-xs font-mono"
                    style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}
                  />

                  <button
                    type="button"
                    disabled={bulkIdiomImporting || !bulkIdiomJsonText.trim()}
                    onClick={async () => {
                      try {
                        setBulkIdiomImporting(true);
                        const parsed = JSON.parse(bulkIdiomJsonText);
                        const rawEntries: any[] = Array.isArray(parsed)
                          ? parsed
                          : Object.values(parsed).flatMap((val) => (Array.isArray(val) ? val : []));

                        const rawList: BulkIdiomImportItem[] = rawEntries
                          .map((entry) => ({
                            phrase: String(entry?.phrase ?? entry?.idiom ?? "").trim(),
                            englishMeaning: String(entry?.englishMeaning ?? entry?.meaning ?? entry?.definition ?? "").trim(),
                            tamilMeaning: entry?.tamilMeaning ? String(entry.tamilMeaning).trim() : undefined,
                            exampleSentence: entry?.exampleSentence ? String(entry.exampleSentence).trim() : undefined,
                            conversationUsage: entry?.conversationUsage ? String(entry.conversationUsage).trim() : undefined,
                            difficulty: entry?.difficulty ? String(entry.difficulty).trim() : undefined,
                          }))
                          .filter((entry) => entry.phrase.length > 0 && entry.englishMeaning.length > 0);

                        if (rawList.length === 0) {
                          setStatusMsg("No valid idiom entries found in the provided JSON.");
                          return;
                        }

                        const res = await bulkImportAdminIdioms(rawList);
                        setStatusMsg(
                          `Idioms bulk import complete: ${res.addedCount} added, ${res.skippedDuplicateCount} duplicate(s) skipped, ${res.invalidCount} invalid.`
                        );
                        setBulkIdiomJsonText("");
                        setShowBulkIdiomImport(false);
                      } catch (err: any) {
                        setStatusMsg(err?.message || "Invalid JSON or idioms import failed.");
                      } finally {
                        setBulkIdiomImporting(false);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {bulkIdiomImporting ? "Importing..." : "Import Idioms"}
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <div>
                <h2 className="text-sm font-bold">Manage All Idioms &amp; Phrases</h2>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  View, search, and delete idioms on a dedicated page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/admin/idioms")}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700"
              >
                View All Idioms <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* LETTERS TAB */}
        {tab === "letters" && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await createLetterLesson({ ...letterForm, isActive: true });
                setLetterForm((prev) => ({ letter: "", pronunciation: "", exampleWords: "", explanation: "", activityPrompt: "", activityAnswer: "", displayOrder: prev.displayOrder + 1 }));
                setStatusMsg("Letter lesson added.");
              }}
              className="rounded-3xl border p-5 space-y-3"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input value={letterForm.letter} onChange={(e) => setLetterForm({ ...letterForm, letter: e.target.value })} placeholder="Letter (e.g. D) *" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
                <input value={letterForm.pronunciation} onChange={(e) => setLetterForm({ ...letterForm, pronunciation: e.target.value })} placeholder="Pronunciation" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
                <input value={letterForm.exampleWords} onChange={(e) => setLetterForm({ ...letterForm, exampleWords: e.target.value })} placeholder="Example words (comma-separated)" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              </div>
              <textarea value={letterForm.explanation} onChange={(e) => setLetterForm({ ...letterForm, explanation: e.target.value })} placeholder="Simple explanation *" className="w-full rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={letterForm.activityPrompt} onChange={(e) => setLetterForm({ ...letterForm, activityPrompt: e.target.value })} placeholder="Activity prompt" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
                <input value={letterForm.activityAnswer} onChange={(e) => setLetterForm({ ...letterForm, activityAnswer: e.target.value })} placeholder="Expected answer" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              </div>
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Add Letter Lesson</button>
            </form>

            <div className="rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <div>
                <h2 className="text-sm font-bold">Manage All Letter Lessons</h2>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  View, search, and delete letter lessons on a dedicated page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/admin/letters")}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700"
              >
                View All Letters <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* KNOWLEDGE TAB */}
        {tab === "knowledge" && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await createKnowledgeItem({ ...knowledgeForm, isActive: true });
                setKnowledgeForm({ title: "", content: "", category: "DailyQuote" });
                setStatusMsg("Knowledge item added.");
              }}
              className="rounded-3xl border p-5 space-y-3"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={knowledgeForm.title} onChange={(e) => setKnowledgeForm({ ...knowledgeForm, title: e.target.value })} placeholder="Title *" className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
                <select value={knowledgeForm.category} onChange={(e) => setKnowledgeForm({ ...knowledgeForm, category: e.target.value as KnowledgeCategory })} className="rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }}>
                  <option value="DailyQuote">Daily Quote</option>
                  <option value="GeneralKnowledge">General Knowledge</option>
                  <option value="InterestingFact">Interesting Fact</option>
                </select>
              </div>
              <textarea value={knowledgeForm.content} onChange={(e) => setKnowledgeForm({ ...knowledgeForm, content: e.target.value })} placeholder="Content *" className="w-full rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Add Knowledge Item</button>
            </form>

            <div className="rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
              <div>
                <h2 className="text-sm font-bold">Manage All Daily Knowledge</h2>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  View, search, and delete daily knowledge items on a dedicated page.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await syncTodayKnowledge();
                      setStatusMsg(`Knowledge synced for ${res.date}: ${res.syncedCount} item(s) updated from 3rd-party APIs.`);
                    } catch (err: any) {
                      setStatusMsg(err?.message || "Failed to sync daily knowledge.");
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-700"
                >
                  <RefreshCw size={14} /> Sync Today&apos;s Knowledge
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/admin/knowledge")}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700"
                >
                  View All Knowledge <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BROADCAST TAB */}
        {tab === "broadcast" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await sendBroadcastNotification({ title: bcTitle, message: bcMsg, targetAudience: "all" });
              setStatusMsg(`Broadcast sent to ${res.recipientsCount} users.`);
              setBcTitle("");
              setBcMsg("");
            }}
            className="rounded-3xl border p-6 space-y-4 max-w-xl"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <h2 className="text-lg font-bold">Broadcast Push Notification</h2>
            <input value={bcTitle} onChange={(e) => setBcTitle(e.target.value)} placeholder="Title" className="w-full rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
            <textarea value={bcMsg} onChange={(e) => setBcMsg(e.target.value)} placeholder="Message" className="w-full rounded-xl border px-3 py-2 text-sm" style={{ backgroundColor: "var(--input-bg)", borderColor: "var(--border)" }} />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5">
              <Send size={14} /> Send Broadcast
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
