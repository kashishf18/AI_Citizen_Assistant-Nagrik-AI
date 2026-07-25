import { MessageSquare, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

export default function RecentSearchesCard({ chatHistory }) {
  const navigate = useNavigate();
  const { t } = useContext(AppContext);

  if (!chatHistory || chatHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <MessageSquare className="text-gray-300 dark:text-gray-600 mb-3" size={40} />
        <p className="text-gray-500 dark:text-gray-400 font-medium">{t("no_recent_searches") || "No recent searches"}</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          {t("chat_history_appears") || "Your AI conversation history will appear here."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {chatHistory.map((session) => {
        // Find the first user message in the session to use as label
        const firstUserMsg = session.messages?.find(m => m.role === "user");
        const label = firstUserMsg?.content ?? "Session";
        const date = new Date(session.created_at);

        return (
          <button
            key={session.session_id}
            onClick={() => navigate("/chat")}
            className="w-full flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <MessageSquare size={18} className="text-blue-400 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{label}</p>
              <div className="flex items-center gap-1.5 mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                <Clock size={11} />
                <span>{date.toLocaleDateString()} · {session.messages?.length ?? 0} {t("messages") || "messages"}</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
