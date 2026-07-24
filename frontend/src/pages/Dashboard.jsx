import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { AppContext } from "../context/AppContext";
import AuthButton from "../components/AuthButton";
import ProfileDrawer from "../components/dashboard/ProfileDrawer";
import SavedSchemesCard from "../components/dashboard/SavedSchemesCard";
import RecentSearchesCard from "../components/dashboard/RecentSearchesCard";
import ApplicationDeadlinesCard from "../components/dashboard/ApplicationDeadlinesCard";
import AIRecommendationsCard from "../components/dashboard/AIRecommendationsCard";
import ProgressTrackerCard from "../components/dashboard/ProgressTrackerCard";
import AnalyticsCard from "../components/dashboard/AnalyticsCard";
import {
  Bookmark, MessageSquare, CalendarClock,
  Sparkles, CheckSquare, BarChart3, User, Loader2
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const SECTIONS = [
  { id: "saved_schemes",   labelKey: "saved_schemes",              defaultLabel: "Saved Schemes",         icon: Bookmark },
  { id: "recent_searches", labelKey: "recent_searches",            defaultLabel: "Recent Searches",        icon: MessageSquare },
  { id: "deadlines",       labelKey: "tab_application_deadlines",  defaultLabel: "Application Deadlines",  icon: CalendarClock },
  { id: "recommendations", labelKey: "tab_ai_recommendations",     defaultLabel: "AI Recommendations",     icon: Sparkles },
  { id: "progress",        labelKey: "tab_progress_tracker",       defaultLabel: "Progress Tracker",       icon: CheckSquare },
  { id: "analytics",       labelKey: "tab_analytics",              defaultLabel: "Analytics",              icon: BarChart3 },
];

function SectionCard({ id, label, icon: Icon, activeId, onSelect, children }) {
  const isActive = activeId === id;
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
      <button
        onClick={() => onSelect(isActive ? null : id)}
        className="w-full flex items-center justify-between px-5 py-4 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
        aria-expanded={isActive}
      >
        <div className="flex items-center gap-3">
          <Icon size={20} className="text-blue-500 shrink-0" />
          <span className="font-semibold text-gray-800 dark:text-gray-200">{label}</span>
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${isActive ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isActive && (
        <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-700 pt-4">
          {children}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { authHeaders, session } = useContext(AuthContext);
  const { t } = useContext(AppContext);
  const [activeSection, setActiveSection] = useState("saved_schemes");
  const [data, setData] = useState({ saved_schemes: [], chat_history: [] });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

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
    <>
      <ProfileDrawer isOpen={profileOpen} onClose={() => setProfileOpen(false)} />

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{t("dashboard_title_main") || "Dashboard"}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {t("dashboard_desc") || "Track your schemes, documents, and application progress."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setProfileOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Edit eligibility profile"
            >
              <User size={16} />
              {t("edit_profile") || "Edit Profile"}
            </button>
            <AuthButton />
          </div>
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

        {/* Dashboard sections */}
        {!loading && !fetchError && (
          <div className="space-y-4">
            <SectionCard id="saved_schemes" label={t("saved_schemes") || "Saved Schemes"} icon={Bookmark}
              activeId={activeSection} onSelect={setActiveSection}>
              <SavedSchemesCard schemes={data.saved_schemes} onUnsave={handleUnsave} />
            </SectionCard>

            <SectionCard id="recent_searches" label={t("recent_searches") || "Recent Searches"} icon={MessageSquare}
              activeId={activeSection} onSelect={setActiveSection}>
              <RecentSearchesCard chatHistory={data.chat_history} />
            </SectionCard>

            <SectionCard id="deadlines" label={t("tab_application_deadlines") || "Application Deadlines"} icon={CalendarClock}
              activeId={activeSection} onSelect={setActiveSection}>
              <ApplicationDeadlinesCard />
            </SectionCard>

            <SectionCard id="recommendations" label={t("tab_ai_recommendations") || "AI Recommendations"} icon={Sparkles}
              activeId={activeSection} onSelect={setActiveSection}>
              <AIRecommendationsCard />
            </SectionCard>

            <SectionCard id="progress" label={t("tab_progress_tracker") || "Progress Tracker"} icon={CheckSquare}
              activeId={activeSection} onSelect={setActiveSection}>
              <ProgressTrackerCard
                schemes={data.saved_schemes}
                onChecklistUpdate={handleChecklistUpdate}
              />
            </SectionCard>

            <SectionCard id="analytics" label={t("tab_analytics") || "Analytics"} icon={BarChart3}
              activeId={activeSection} onSelect={setActiveSection}>
              <AnalyticsCard
                savedCount={data.saved_schemes.length}
                historyCount={data.chat_history?.length ?? 0}
              />
            </SectionCard>
          </div>
        )}
      </div>
    </>
  );
}
