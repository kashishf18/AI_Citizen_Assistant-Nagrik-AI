import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const SUGGESTIONS = [
  { key: "sugg_btech", text: "I am a B.Tech student" },
  { key: "sugg_scholarships", text: "Scholarships" },
  { key: "sugg_pm_kisan", text: "PM Kisan" },
  { key: "sugg_housing", text: "Housing subsidy" },
  { key: "sugg_business", text: "Business loan" },
  { key: "sugg_women", text: "Women entrepreneur" }
];

export default function PromptSuggestions() {
  const navigate = useNavigate();
  const { t } = useContext(AppContext);

  const handleClick = (text) => {
    navigate("/chat", { state: { query: text } });
  };

  return (
    <section className="w-full mb-12">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-yellow-500" size={20} />
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{t("try_asking_about") || "Try asking about"}</h2>
      </div>
      <div className="flex flex-wrap gap-3">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion.key}
            onClick={() => handleClick(t(suggestion.key) || suggestion.text)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {t(suggestion.key) || suggestion.text}
          </button>
        ))}
      </div>
    </section>
  );
}
