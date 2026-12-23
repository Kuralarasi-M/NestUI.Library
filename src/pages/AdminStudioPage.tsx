import { useEffect, useState } from "react";
import { Shield, Menu, RefreshCw, Plus, Trash2, Play, Send } from "lucide-react";
import { getLoggedInUser } from "../services/authServices";
import {
  getAdminWords,
  addAdminWord,
  updateAdminWord,
  retryAdminWordFetch,
  deleteAdminWord,
  runDailyWordJob,
  type AdminVocabularyWord,
} from "../services/englishLearningService";
import { getAdminIdioms, createIdiom, deleteIdiom, type IdiomPhrase } from "../services/idiomsService";
import { getAdminLetters, createLetterLesson, deleteLetterLesson, type LetterLesson } from "../services/lettersService";
import { getAdminKnowledge, createKnowledgeItem, deleteKnowledgeItem, type DailyKnowledgeItem, type KnowledgeCategory } from "../services/knowledgeService";
import { sendBroadcastNotification } from "../services/notificationService";

interface AdminStudioPageProps {
  onOpenMenu?: () => void;
}

type AdminTab = "words" | "idioms" | "letters" | "knowledge" | "broadcast";

export default function AdminStudioPage({ onOpenMenu }: AdminStudioPageProps) {
  const user = getLoggedInUser();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [tab, setTab] = useState<AdminTab>("words");
  const [statusMsg, setStatusMsg] = useState("");

  // Words state
  const [words, setWords] = useState<AdminVocabularyWord[]>([]);
  const [newWord, setNewWord] = useState("");
  const [newWordTamil, setNewWordTamil] = useState("");
  const [newWordDiff, setNewWordDiff] = useState("Medium");
  const [editingTamilId, setEditingTamilId] = useState<number | null>(null);
  const [editingTamilVal, setEditingTamilVal] = useState("");

  // Idioms state
  const [idioms, setIdioms] = useState<IdiomPhrase[]>([]);
  const [idiomForm, setIdiomForm] = useState({ phrase: "", englishMeaning: "", tamilMeaning: "", exampleSentence: "", conversationUsage: "", difficulty: "Medium" });

  // Letters state
  const [letters, setLetters] = useState<LetterLesson[]>([]);
  const [letterForm, setLetterForm] = useState({ letter: "", pronunciation: "", exampleWords: "", explanation: "", activityPrompt: "", activityAnswer: "", displayOrder: 1 });

  // Knowledge state
  const [knowledge, setKnowledge] = useState<DailyKnowledgeItem[]>([]);
  const [knowledgeForm, setKnowledgeForm] = useState<{ title: string; content: string; category: KnowledgeCategory }>({ title: "", content: "", category: "DailyQuote" });

  // Broadcast state
  const [bcTitle, setBcTitle] = useState("");
  const [bcMsg, setBcMsg] = useState("");

  async function loadTab(currentTab: AdminTab) {
    if (!isAdmin) return;
    if (currentTab === "words") setWords(await getAdminWords());
    if (currentTab === "idioms") setIdioms(await getAdminIdioms());
    if (currentTab === "letters") setLetters(await getAdminLetters());
    if (currentTab === "knowledge") setKnowledge(await getAdminKnowledge());
  }

  useEffect(() => {
    loadTab(tab).catch(() => {});
  }, [tab]);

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
          <button
            onClick={async () => {
              const res = await runDailyWordJob();
              setStatusMsg(`Job completed: fetched ${res.fetchedCount} words, batch ${res.batchDate} has ${res.publishedWordsCount} word(s).`);
              loadTab("words");
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-700"
          >
            <Play size={14} /> Run Dictionary &amp; Daily Batch Job
          </button>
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
                  loadTab("words");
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

            <div className="space-y-2">
              {words.map((w) => (
                <div key={w.id} className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <div>
                    <div className="flex items-center gap-2">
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
                            loadTab("words");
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
                        onClick={async () => { await retryAdminWordFetch(w.id); loadTab("words"); }}
                        className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <RefreshCw size={13} /> Retry Fetch
                      </button>
                    )}
                    <button
                      onClick={async () => { await updateAdminWord(w.id, { isActive: !w.isActive }); loadTab("words"); }}
                      className="px-3 py-1.5 rounded-xl border text-xs font-bold"
                      style={{ borderColor: "var(--border)" }}
                    >
                      {w.isActive ? "Active" : "Inactive"}
                    </button>
                    <button onClick={async () => { await deleteAdminWord(w.id); loadTab("words"); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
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
                loadTab("idioms");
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

            <div className="space-y-2">
              {idioms.map((i) => (
                <div key={i.id} className="rounded-2xl border p-4 flex items-center justify-between" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <div>
                    <p className="font-bold">{i.phrase}</p>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{i.englishMeaning}</p>
                  </div>
                  <button onClick={async () => { await deleteIdiom(i.id); loadTab("idioms"); }} className="p-2 text-rose-500">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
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
                setLetterForm({ letter: "", pronunciation: "", exampleWords: "", explanation: "", activityPrompt: "", activityAnswer: "", displayOrder: letters.length + 2 });
                loadTab("letters");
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

            <div className="space-y-2">
              {letters.map((l) => (
                <div key={l.id} className="rounded-2xl border p-4 flex items-center justify-between" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <div>
                    <p className="font-bold">Letter {l.letter} ({l.pronunciation})</p>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{l.exampleWords}</p>
                  </div>
                  <button onClick={async () => { await deleteLetterLesson(l.id); loadTab("letters"); }} className="p-2 text-rose-500">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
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
                loadTab("knowledge");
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

            <div className="space-y-2">
              {knowledge.map((k) => (
                <div key={k.id} className="rounded-2xl border p-4 flex items-center justify-between" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
                  <div>
                    <p className="font-bold">{k.title} <span className="text-xs font-normal text-amber-500">({k.category})</span></p>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{k.content}</p>
                  </div>
                  <button onClick={async () => { await deleteKnowledgeItem(k.id); loadTab("knowledge"); }} className="p-2 text-rose-500">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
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
