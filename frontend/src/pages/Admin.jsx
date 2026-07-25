import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { AppContext } from "../context/AppContext";
import AdminDocList from "../components/AdminDocList";
import AnalyticsDashboard from "../components/AnalyticsDashboard";
import FeedbackExportPanel from "../components/FeedbackExportPanel";
import { Lock, FileText, BarChart3, MessageSquare, LogOut, KeyRound } from "lucide-react";

export default function Admin() {
  const { session } = useContext(AuthContext);
  const { t } = useContext(AppContext);
  const [secret, setSecret] = useState(sessionStorage.getItem("adminSecret") || "");
  const [unlocked, setUnlocked] = useState(!!sessionStorage.getItem("adminSecret") || !!session);
  const [activeTab, setActiveTab] = useState("documents");

  const handleLogin = (e) => {
    e.preventDefault();
    sessionStorage.setItem("adminSecret", secret);
    setUnlocked(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("adminSecret");
    setSecret("");
    setUnlocked(false);
  };

  if (!unlocked) {
    return (
      <div className="flex items-center justify-center h-full w-full p-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-lg p-8 w-full max-w-md">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center">
              <Lock size={32} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-6">{t("admin_access") || "Admin Access"}</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-secret" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("admin_secret_label") || "Admin Secret"}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <KeyRound size={18} />
                </div>
                <input
                  id="admin-secret"
                  type="password"
                  placeholder={t("admin_secret_placeholder") || "Enter secret key..."}
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors focus:outline-none focus:ring-4 focus:ring-blue-500/30"
            >
              {t("unlock_dashboard") || "Unlock Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "documents", labelKey: "tab_documents", defaultLabel: "Documents", icon: FileText },
    { id: "analytics", labelKey: "tab_analytics", defaultLabel: "Analytics", icon: BarChart3 },
    { id: "feedback", labelKey: "tab_feedback", defaultLabel: "Feedback", icon: MessageSquare },
  ];

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">{t("admin_panel") || "Admin Panel"}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t("admin_panel_desc") || "Manage documents, view analytics, and export feedback."}</p>
        </div>
        {!session && (
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            {t("lock_session") || "Lock Session"}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-800 pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 inset-ring inset-ring-white dark:inset-ring-gray-900 ${
                isActive
                  ? "bg-blue-50 text-blue-700 border-b-2 border-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800"
              }`}
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={18} />
              {t(tab.labelKey) || tab.defaultLabel}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "documents" && <AdminDocList secret={secret} token={session?.access_token} />}
        {activeTab === "analytics" && <AnalyticsDashboard secret={secret} token={session?.access_token} />}
        {activeTab === "feedback" && <FeedbackExportPanel secret={secret} token={session?.access_token} />}
      </div>
    </div>
  );
}
