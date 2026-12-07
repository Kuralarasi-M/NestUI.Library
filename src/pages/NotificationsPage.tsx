import { useEffect, useState } from "react";
import { Bell, CheckCheck, RefreshCw, Sparkles, UserPlus, Radio, ArrowLeft, Menu, BellRing } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type AppNotification,
} from "../services/notificationService";
import { getLoggedInUser } from "../services/authServices";
import { enablePushNotifications, isPushNotificationReady } from "../services/fcmService";

interface NotificationsPageProps {
  onOpenMenu?: () => void;
}

export default function NotificationsPage({ onOpenMenu }: NotificationsPageProps) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const currentUser = getLoggedInUser();
  const isAdmin = currentUser?.role?.toLowerCase() === "admin";

  const [activeTab, setActiveTab] = useState<"inbox" | "sent">("inbox");
  const [pushReady, setPushReady] = useState<boolean>(() => isPushNotificationReady());
  const [pushStatusMsg, setPushStatusMsg] = useState("");
  const [enablingPush, setEnablingPush] = useState(false);

  async function handleEnablePush() {
    if (!currentUser?.userId) return;
    setEnablingPush(true);
    setPushStatusMsg("");
    const result = await enablePushNotifications(currentUser.userId, undefined, currentUser.token);
    setEnablingPush(false);
    if (result.ok) {
      setPushReady(true);
      setPushStatusMsg("Push notifications enabled on this device!");
    } else {
      setPushStatusMsg(result.reason || "Could not enable push notifications.");
    }
  }

  async function loadData() {
    try {
      setLoading(true);
      setError("");
      const list = await getMyNotifications();
      setNotifications(list);
    } catch (err: any) {
      if (err?.message?.includes("401") || err?.message?.includes("Unauthorized")) {
        navigate("/login");
        return;
      }
      setError("Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    const handleFcmSynced = () => setPushReady(isPushNotificationReady());
    window.addEventListener("fcm-token-synced", handleFcmSynced);
    return () => window.removeEventListener("fcm-token-synced", handleFcmSynced);
  }, []);

  async function handleMarkRead(id: number) {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.warn("Error marking read:", err);
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.warn("Error marking all read:", err);
    }
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // For Admins: segregate incoming registration/system alerts from broadcast announcements
  const displayedNotifications = notifications.filter((n) => {
    if (!isAdmin) return true;
    if (activeTab === "inbox") {
      // Incoming inbox: new user registrations, user logins, and system alerts
      return n.title.toLowerCase().includes("registered") || n.title.toLowerCase().includes("login");
    } else {
      // Sent broadcasts / announcements sent to library members
      return !n.title.toLowerCase().includes("registered") && !n.title.toLowerCase().includes("login");
    }
  });

  return (
    <main
      className="min-h-screen p-4 sm:p-8"
      style={{
        backgroundColor: "var(--page-bg)",
        color: "var(--text-primary)",
      }}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                aria-label="Open navigation menu"
                className="lg:hidden p-2.5 rounded-2xl border transition hover:opacity-80 shrink-0 shadow-xs mt-1"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--text-primary)",
                }}
              >
                <Menu size={20} />
              </button>
            )}
            <div>
              <button
                onClick={() => navigate(-1)}
                className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-80 transition"
                style={{ color: "var(--link)" }}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: "var(--surface)",
                    color: "var(--accent)",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  }}
                >
                  <Bell size={22} />
                </div>
                Notifications
              {unreadCount > 0 && (
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--btn-primary)",
                    color: "var(--btn-text)",
                  }}
                >
                  {unreadCount} unread
                </span>
              )}
            </h1>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
              {isAdmin
                ? "Review incoming user registration alerts and manage broadcast announcements."
                : "Stay updated with library announcements, broadcasts, and system updates."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {isAdmin && (
              <button
                onClick={() => navigate("/admin/broadcast")}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold shadow-sm transition hover:opacity-90 flex items-center gap-1.5"
                style={{
                  backgroundColor: "var(--btn-primary)",
                  color: "var(--btn-text)",
                }}
              >
                <Radio size={14} /> Send Broadcast
              </button>
            )}

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="rounded-xl border px-3.5 py-2 text-xs font-semibold transition hover:opacity-90 flex items-center gap-1.5"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--text-primary)",
                }}
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}

            <button
              onClick={loadData}
              title="Refresh notifications"
              className="rounded-xl border p-2 hover:opacity-80 transition"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* Mobile Chrome / Device Push Permission Prompt */}
        {!pushReady && (
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                <BellRing size={18} />
              </div>
              <div>
                <p className="text-sm font-bold">Enable Push Notifications on this device</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {pushStatusMsg || "Tap Enable to allow push alerts directly in Mobile or Desktop Chrome."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleEnablePush}
              disabled={enablingPush}
              className="shrink-0 rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition hover:opacity-90 disabled:opacity-50"
              style={{
                backgroundColor: "var(--btn-primary)",
                color: "var(--btn-text)",
              }}
            >
              {enablingPush ? "Enabling..." : "Enable Push"}
            </button>
          </div>
        )}

        {pushReady && pushStatusMsg && (
          <div className="rounded-2xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            {pushStatusMsg}
          </div>
        )}

        {/* Admin Tabs: Segregate Inbox vs Sent Broadcasts */}
        {isAdmin && (
          <div
            className="flex items-center gap-2 p-1.5 rounded-2xl border"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <button
              onClick={() => setActiveTab("inbox")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "inbox" ? "shadow-sm" : "opacity-70 hover:opacity-100"
              }`}
              style={
                activeTab === "inbox"
                  ? { backgroundColor: "var(--btn-primary)", color: "var(--btn-text)" }
                  : { color: "var(--text-primary)" }
              }
            >
              <UserPlus size={15} />
              Incoming Inbox (Registrations & Alerts)
            </button>

            <button
              onClick={() => setActiveTab("sent")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "sent" ? "shadow-sm" : "opacity-70 hover:opacity-100"
              }`}
              style={
                activeTab === "sent"
                  ? { backgroundColor: "var(--btn-primary)", color: "var(--btn-text)" }
                  : { color: "var(--text-primary)" }
              }
            >
              <Radio size={15} />
              Broadcasts & Announcements
            </button>
          </div>
        )}

        {/* List of Notifications */}
        {loading && (
          <div className="py-20 text-center text-sm" style={{ color: "var(--text-secondary)" }}>
            Loading notifications...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl bg-red-50 p-4 text-red-700 dark:bg-red-950/30 dark:text-red-300 text-sm">
            {error}
          </div>
        )}

        {!loading && !error && displayedNotifications.length === 0 && (
          <div
            className="flex flex-col items-center justify-center rounded-3xl border border-dashed py-20 text-center"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <Bell size={48} className="mb-3 opacity-40" style={{ color: "var(--text-secondary)" }} />
            <h3 className="text-base font-semibold">
              {isAdmin && activeTab === "inbox"
                ? "No incoming user registration alerts yet"
                : isAdmin && activeTab === "sent"
                ? "No broadcasts sent yet"
                : "You're all caught up!"}
            </h3>
            <p className="mt-1 max-w-sm text-xs" style={{ color: "var(--text-secondary)" }}>
              {isAdmin && activeTab === "inbox"
                ? "When new users register, registration alerts will appear in this inbox."
                : isAdmin && activeTab === "sent"
                ? "Use the Send Broadcast button above to announce library updates to members."
                : "No notifications right now. New announcements and alerts will appear here."}
            </p>
          </div>
        )}

        {!loading && !error && displayedNotifications.length > 0 && (
          <div
            className="rounded-3xl border overflow-hidden shadow-sm divide-y"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            {displayedNotifications.map((item) => {
              const isRegisterAlert = item.title.toLowerCase().includes("user registered");

              return (
                <div
                  key={item.id}
                  onClick={() => !item.isRead && handleMarkRead(item.id)}
                  className={`flex items-start justify-between gap-4 p-4 sm:p-5 transition cursor-pointer hover:opacity-95 ${
                    !item.isRead ? "font-medium" : "opacity-85"
                  }`}
                  style={{
                    backgroundColor: !item.isRead ? "var(--surface-secondary)" : "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: isRegisterAlert ? "rgba(16, 185, 129, 0.15)" : "rgba(0, 71, 171, 0.15)",
                        color: isRegisterAlert ? "#10B981" : "var(--accent)",
                      }}
                    >
                      {isRegisterAlert ? <UserPlus size={19} /> : <Sparkles size={19} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold">{item.title}</h4>
                        {!item.isRead && (
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: "var(--accent)" }}
                          />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {item.message}
                      </p>
                      <span className="mt-2 block text-[10px]" style={{ color: "var(--text-secondary)" }}>
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {!item.isRead && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkRead(item.id);
                      }}
                      className="shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold border hover:opacity-80 transition"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        color: "var(--link)",
                      }}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
