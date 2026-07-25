import { useNavigate } from "react-router-dom";
import { Sparkles, MessageSquare } from "lucide-react";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const WELCOME_PROMPTS = [
  { key: "sugg_up_farmers", text: "Schemes for farmers in UP" },
  { key: "sugg_btech_scholarships", text: "Scholarships for B.Tech students" },
  { key: "sugg_pm_awas", text: "PM Awas Yojana eligibility" },
  { key: "sugg_women_loans", text: "Women entrepreneur loans" },
  { key: "sugg_senior_healthcare", text: "Healthcare for senior citizens" },
];

export default function ChatEmptyState() {
  const navigate = useNavigate();
  const { t } = useContext(AppContext);

  const handlePromptClick = (text) => {
    navigate("/chat", { state: { query: text } });
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 py-16 select-none">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 mb-6">
        <MessageSquare size={32} />
      </div>

      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("welcome_to_nagrik") || "Welcome to Nagrik AI"}</h2>
      <p className="text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed mb-8">
        {t("welcome_desc") || "Ask me anything about government schemes — eligibility, documents, application process, and more."}
      </p>

      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-yellow-500" size={16} />
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{t("suggested_queries") || "Suggested queries"}</span>
      </div>

      <div className="flex flex-wrap justify-center gap-2 max-w-lg">
        {WELCOME_PROMPTS.map((prompt) => (
          <button
            key={prompt.key}
            onClick={() => handlePromptClick(t(prompt.key) || prompt.text)}
            className="px-4 py-2 rounded-full text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {t(prompt.key) || prompt.text}
          </button>
        ))}
      </div>
    </div>
  );
}
