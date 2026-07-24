import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { AppContext } from "../context/AppContext";
import AuthButton from "../components/AuthButton";
import ProfileTab from "../components/dashboard/ProfileTab";
import SavedSchemesCard from "../components/dashboard/SavedSchemesCard";
import RecentSearchesCard from "../components/dashboard/RecentSearchesCard";
import ApplicationDeadlinesCard from "../components/dashboard/ApplicationDeadlinesCard";
import AIRecommendationsCard from "../components/dashboard/AIRecommendationsCard";
import ProgressTrackerCard from "../components/dashboard/ProgressTrackerCard";
import AnalyticsCard from "../components/dashboard/AnalyticsCard";
import {
  Bookmark, MessageSquare, CalendarClock,
  Sparkles, CheckSquare, BarChart3, User, Loader2, LayoutDashboard
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";





export default function Dashboard() {
  const { authHeaders, session } = useContext(AuthContext);
  const { t } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState({ saved_schemes: [], chat_history: [] });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setFetchError(null);
    fetch(`${API_BASE_URL}/api/user/dashboard`, { headers: authHeaders })
      .then(async (r) => {
        if (!r.ok) {
          let errDetail = `HTTP ${r.status}`;
          try {
            const errData = await r.json();
            errDetail = errData.detail || errDetail;
          } catch(e) {}
          throw new Error(errDetail);
        }
        return r.json();
      })
      .then((res) => setData(res))
      .catch((err) => setFetchError(err.message))
      .finally(() => setLoading(false));
  }, [authHeaders]);

  const handleUnsave = async (schemeId) => {
    try {
      await fetch(`${API_BASE_URL}/api/user/saved-schemes/${schemeId}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setData((prev) => ({
        ...prev,
        saved_schemes: prev.saved_schemes.filter((s) => s.id !== schemeId),
      }));
    } catch (err) {
      console.error("Unsave failed", err);
    }
  };

  const handleChecklistUpdate = (schemeId, docType, checked) => {
    setData((prev) => ({
      ...prev,
      saved_schemes: prev.saved_schemes.map((s) =>
        s.id === schemeId ? { ...s, checklist: { ...s.checklist, [docType]: checked } } : s
      ),
    }));
  };

  return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{t("my_account") || "My Account"}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {t("my_account_desc") || "Manage your profile, saved schemes, and applications."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <AuthButton />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
              activeTab === "overview"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            <LayoutDashboard size={16} />
            {t("tab_overview") || "Overview"}
          </button>
          <button
            onClick={() => setActiveTab("saved")}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
              activeTab === "saved"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            <Bookmark size={16} />
            {t("saved_schemes") || "Saved Schemes"}
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
              activeTab === "profile"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            <User size={16} />
            {t("profile") || "Profile"}
          </button>
        </div>

        {/* Loading / error states */}
        {loading && (
          <div className="flex items-center justify-center py-20 gap-3 text-gray-500 dark:text-gray-400">
            <Loader2 size={24} className="animate-spin" />
            <span>{t("loading_dashboard") || "Loading your dashboard…"}</span>
          </div>
        )}

        {!loading && fetchError && (
          <div className="rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 text-center text-red-700 dark:text-red-300 text-sm">
            {t("failed_load_dashboard") || "Failed to load dashboard data:"} {fetchError}
          </div>
        )}

        {/* Tab Content */}
        {!loading && !fetchError && (
          <div className="mt-6">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <RecentSearchesCard chatHistory={data.chat_history} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ApplicationDeadlinesCard />
                  <AnalyticsCard
                    savedCount={data.saved_schemes.length}
                    historyCount={data.chat_history?.length ?? 0}
                  />
                </div>
                <AIRecommendationsCard />
                <ProgressTrackerCard
                  schemes={data.saved_schemes}
                  onChecklistUpdate={handleChecklistUpdate}
                />
              </div>
            )}
            
            {activeTab === "saved" && (
              <div className="space-y-4">
                <SavedSchemesCard schemes={data.saved_schemes} onUnsave={handleUnsave} />
              </div>
            )}

            {activeTab === "profile" && (
              <ProfileTab />
            )}
          </div>
        )}
      </div>
    </>
  );
}
