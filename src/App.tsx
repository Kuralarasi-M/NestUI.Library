import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
  useOutletContext,
} from "react-router-dom";

import Sidebar from "./components/SideBar";
import Dashboard from "./pages/Dashboard";
import DailyWordsPage from "./pages/DailyWordsPage";
import IdiomsPage from "./pages/IdiomsPage";
import LettersPage from "./pages/LettersPage";
import WordGamesPage from "./pages/WordGamesPage";
import DailyKnowledgePage from "./pages/DailyKnowledgePage";
import ProgressPage from "./pages/ProgressPage";
import ProfilePage from "./pages/ProfilePage";
import NotificationsPage from "./pages/NotificationsPage";
import AdminStudioPage from "./pages/AdminStudioPage";
import AdminAllWordsPage from "./pages/AdminAllWordsPage";
import AdminAllIdiomsPage from "./pages/AdminAllIdiomsPage";
import AdminAllLettersPage from "./pages/AdminAllLettersPage";
import AdminAllKnowledgePage from "./pages/AdminAllKnowledgePage";
import NotFoundPage from "./pages/NotFoundPage";
import AuthPage from "./pages/AuthPage";
import { getLoggedInUser } from "./services/authServices";
import { initForegroundFcmListener } from "./services/fcmService";

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = getLoggedInUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64">
        <Outlet context={{ onOpenMenu: () => setSidebarOpen(true) }} />
      </div>
    </>
  );
}

function withMenu(Component: React.ComponentType<{ onOpenMenu: () => void }>) {
  return function WrappedRoute() {
    const { onOpenMenu } = useOutletContext<{ onOpenMenu: () => void }>();
    return <Component onOpenMenu={onOpenMenu} />;
  };
}

const DashboardRoute = withMenu(Dashboard);
const DailyWordsRoute = withMenu(DailyWordsPage);
const IdiomsRoute = withMenu(IdiomsPage);
const LettersRoute = withMenu(LettersPage);
const GamesRoute = withMenu(WordGamesPage);
const KnowledgeRoute = withMenu(DailyKnowledgePage);
const ProgressRoute = withMenu(ProgressPage);
const ProfileRoute = withMenu(ProfilePage);
const NotificationsRoute = withMenu(NotificationsPage);
const AdminRoute = withMenu(AdminStudioPage);
const AdminAllWordsRoute = withMenu(AdminAllWordsPage);
const AdminAllIdiomsRoute = withMenu(AdminAllIdiomsPage);
const AdminAllLettersRoute = withMenu(AdminAllLettersPage);
const AdminAllKnowledgeRoute = withMenu(AdminAllKnowledgePage);
const NotFoundRoute = withMenu(NotFoundPage);

export default function App() {
  const [pushToast, setPushToast] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    initForegroundFcmListener();

    let hideTimer: number | undefined;
    const onFcmMessage = (event: Event) => {
      const detail = (event as CustomEvent<{ title?: string; body?: string }>).detail;
      if (!detail?.title && !detail?.body) return;

      setPushToast({ title: detail.title || "Notification", body: detail.body || "" });
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setPushToast(null), 8000);
    };

    window.addEventListener("fcm-notification-received", onFcmMessage);
    return () => {
      window.removeEventListener("fcm-notification-received", onFcmMessage);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, []);

  return (
    <BrowserRouter>
      {pushToast && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-2xl border border-indigo-200 bg-white p-4 shadow-2xl dark:border-indigo-500/30 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pushToast.title}</p>
              {pushToast.body && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {pushToast.body}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPushToast(null)}
              className="rounded-lg px-2 py-0.5 text-xs font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      <Routes>
        <Route path="/login" element={<AuthPage />} />

        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardRoute />} />
          <Route path="/daily-words" element={<DailyWordsRoute />} />
          <Route path="/idioms" element={<IdiomsRoute />} />
          <Route path="/letters" element={<LettersRoute />} />
          <Route path="/games" element={<GamesRoute />} />
          <Route path="/knowledge" element={<KnowledgeRoute />} />
          <Route path="/progress" element={<ProgressRoute />} />
          <Route path="/profile" element={<ProfileRoute />} />
          <Route path="/notifications" element={<NotificationsRoute />} />
          <Route path="/admin" element={<AdminRoute />} />
          <Route path="/admin/words" element={<AdminAllWordsRoute />} />
          <Route path="/admin/idioms" element={<AdminAllIdiomsRoute />} />
          <Route path="/admin/letters" element={<AdminAllLettersRoute />} />
          <Route path="/admin/knowledge" element={<AdminAllKnowledgeRoute />} />
          <Route path="*" element={<NotFoundRoute />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
