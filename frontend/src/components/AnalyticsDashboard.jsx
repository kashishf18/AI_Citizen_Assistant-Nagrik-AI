import { useState, useEffect, useContext } from "react";
import { BarChart3, TrendingUp, Users, Loader2 } from "lucide-react";
import { AppContext } from "../context/AppContext";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function AnalyticsDashboard({ secret, token }) {
  const { t } = useContext(AppContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { "X-Admin-Secret": secret };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    fetch(`${API_BASE_URL}/api/admin/analytics`, { headers })
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, [secret, token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-gray-500 dark:text-gray-400">
        <Loader2 size={24} className="animate-spin mr-3" />
        <span className="font-medium">{t("loading_analytics") || "Loading analytics..."}</span>
      </div>
    );
  }
  
  if (!data) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl font-medium">
        {t("failed_load_analytics") || "Failed to load analytics."}
      </div>
    );
  }

  const maxMentions = Math.max(...data.top_schemes.map(s => s[1]), 1);
  const isSatisfied = data.satisfaction_pct >= 80;

  return (
    <div className="flex flex-col gap-8">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
        <BarChart3 size={24} className="text-blue-500" />
        {t("analytics_dashboard_title") || "Analytics Dashboard"}
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 font-medium mb-3">
            <Users size={20} />
            {t("total_queries") || "Total Queries"}
          </div>
          <div className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white">
            {data.total_queries}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 font-medium mb-3">
            <TrendingUp size={20} />
            {t("satisfaction_rate") || "Satisfaction Rate"}
          </div>
          <div className="flex items-baseline gap-2">
            <div className={`text-4xl sm:text-5xl font-extrabold ${isSatisfied ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
              {data.satisfaction_pct !== null ? `${data.satisfaction_pct.toFixed(0)}%` : "N/A"}
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              ({data.total_feedback_count} ratings)
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm">
        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{t("top_schemes_mentions") || "Top Schemes (Mentions)"}</h4>
        
        <div className="flex flex-col gap-4">
          {data.top_schemes.map(([name, count]) => (
            <div key={name} className="flex items-center gap-4">
              <div 
                className="w-1/3 sm:w-1/4 text-sm font-medium text-gray-700 dark:text-gray-300 truncate" 
                title={name}
              >
                {name}
              </div>
              <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 dark:bg-blue-600 rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${(count / maxMentions) * 100}%` }} 
                />
              </div>
              <div className="w-12 text-sm font-bold text-gray-900 dark:text-white text-right">
                {count}
              </div>
            </div>
          ))}
          {data.top_schemes.length === 0 && (
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium py-4 text-center">
              {t("no_scheme_mentions") || "No scheme mentions yet."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
