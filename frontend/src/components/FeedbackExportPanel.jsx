import { useState, useEffect, useContext } from "react";
import { Download, MessageSquare, ThumbsUp, ThumbsDown, Loader2 } from "lucide-react";
import { AppContext } from "../context/AppContext";

// Native CSV export — avoids json2csv ESM compatibility issues
function toCSV(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [headers.join(","), ...rows.map(r => headers.map(h => escape(r[h])).join(","))].join("\n");
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function FeedbackExportPanel({ secret, token }) {
  const { t } = useContext(AppContext);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { "X-Admin-Secret": secret };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    fetch(`${API_BASE_URL}/api/admin/feedback/export`, { headers })
      .then(r => r.json())
      .then(d => setFeedback(d.feedback || []))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, [secret, token]);

  const handleExport = () => {
    if (feedback.length === 0) return alert(t("no_data_export") || "No data to export");
    try {
      const csv = toCSV(feedback);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', 'feedback_export.csv');
      a.click();
    } catch (err) {
      console.error(err);
      alert(t("export_failed") || "Export failed");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <MessageSquare size={20} className="text-blue-500" />
          {t("user_feedback_title") || "User Feedback"}
        </h3>
        <button 
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
          onClick={handleExport} 
          disabled={feedback.length === 0}
        >
          <Download size={16} />
          {t("download_csv") || "Download CSV"}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-gray-500 dark:text-gray-400">
            <Loader2 size={24} className="animate-spin mr-3" />
            <span className="font-medium">{t("loading_feedback") || "Loading feedback..."}</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm whitespace-nowrap">{t("col_date") || "Date"}</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm text-center">{t("col_rating") || "Rating"}</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm">{t("col_comment") || "Comment"}</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm">{t("col_user_id") || "User ID"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {feedback.map(f => (
                  <tr key={f.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {new Date(f.created_at).toLocaleString(undefined, { 
                        year: 'numeric', month: 'short', day: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="p-4 text-center">
                      {f.rating > 0 ? (
                        <ThumbsUp size={18} className="text-green-500 inline-block" />
                      ) : (
                        <ThumbsDown size={18} className="text-red-500 inline-block" />
                      )}
                    </td>
                    <td className="p-4 text-sm text-gray-900 dark:text-gray-100 max-w-md">
                      {f.comment ? (
                        <p className="truncate" title={f.comment}>{f.comment}</p>
                      ) : (
                        <span className="text-gray-400 italic">{t("no_comment") || "No comment"}</span>
                      )}
                    </td>
                    <td className="p-4 text-xs font-mono text-gray-500 dark:text-gray-400">
                      {f.user_id.split("-")[0]}...
                    </td>
                  </tr>
                ))}
                {feedback.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                      {t("no_feedback_yet") || "No feedback recorded yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
