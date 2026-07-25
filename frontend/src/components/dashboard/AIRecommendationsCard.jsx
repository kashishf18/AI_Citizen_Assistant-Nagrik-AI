import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const SUGGESTION_CHIPS = [
  { key: "ai_chip_income", text: "Schemes for my income range" },
  { key: "ai_chip_education", text: "Education scholarships" },
  { key: "ai_chip_women", text: "Women entrepreneur schemes" },
  { key: "ai_chip_housing", text: "Housing loan subsidies" },
  { key: "ai_chip_senior", text: "Senior citizen benefits" },
];

/**
 * AIRecommendationsCard — The backend /api/user/dashboard does not return
 * an AI recommendations array. We show smart prompt chips to guide users
 * to the chat, which will produce personalized results via the AI backend.
 * No fabricated scheme names are shown.
 */
export default function AIRecommendationsCard() {
  const navigate = useNavigate();
  const { t } = useContext(AppContext);

  return (
    <div className="py-4">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-yellow-500" size={18} />
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("ai_recommendations_prompt") || "Ask AI to find personalized recommendations based on your profile"}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {SUGGESTION_CHIPS.map((chip) => {
          const label = t(chip.key) || chip.text;
          return (
            <button
              key={chip.key}
              onClick={() => navigate("/chat", { state: { query: label } })}
              className="px-3 py-1.5 rounded-full text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
