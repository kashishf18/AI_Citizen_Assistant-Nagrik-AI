import { BarChart3 } from "lucide-react";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

/**
 * AnalyticsCard — Backend /api/user/dashboard returns saved_schemes and chat_history counts.
 * We derive simple stats from those. No fabricated metrics.
 */
export default function AnalyticsCard({ savedCount, historyCount }) {
  const { t } = useContext(AppContext);

  const stats = [
    { labelKey: "stat_saved_schemes", value: savedCount, color: "bg-blue-500" },
    { labelKey: "stat_chat_sessions", value: historyCount, color: "bg-indigo-500" },
    { labelKey: "stat_docs_tracked", value: "—", color: "bg-gray-400", noteKey: "coming_soon" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <BarChart3 size={18} className="text-blue-500" />
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("analytics_overview") || "Your activity overview"}</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.labelKey}
            className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-4 text-center"
          >
            <p className={`text-2xl font-extrabold text-gray-900 dark:text-white ${stat.noteKey ? "text-gray-400 dark:text-gray-500" : ""}`}>
              {stat.value}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t(stat.labelKey) || stat.labelKey}</p>
            {stat.noteKey && <p className="text-xs text-gray-400 mt-0.5 italic">{t(stat.noteKey) || "coming soon"}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
