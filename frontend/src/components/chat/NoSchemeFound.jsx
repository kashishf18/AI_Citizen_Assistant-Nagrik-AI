import { useNavigate } from "react-router-dom";
import { SearchX } from "lucide-react";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const FALLBACK_CHIPS = [
  { key: "fallback_chip_1", text: "Scholarships for students" },
  { key: "fallback_chip_2", text: "PM Kisan scheme" },
  { key: "fallback_chip_3", text: "Housing subsidy" },
  { key: "fallback_chip_4", text: "Business loan for women" },
  { key: "fallback_chip_5", text: "Healthcare for seniors" },
  { key: "fallback_chip_6", text: "Employment scheme" },
];

export default function NoSchemeFound({ data }) {
  const navigate = useNavigate();
  const { t } = useContext(AppContext);
  // data.suggested_schemes would come from backend if it ever sends them
  const suggestions = data?.suggested_schemes;
  const chips = suggestions?.length ? suggestions.map(s => ({ key: null, text: s })) : FALLBACK_CHIPS;

  return (
    <div className="bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <SearchX className="text-gray-400 shrink-0" size={24} />
        <div>
          <p className="font-semibold text-gray-800 dark:text-gray-200">{t("no_exact_scheme") || "No exact scheme found."}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {data?.answer ?? (t("no_specific_scheme_fallback") || "We couldn't find a specific scheme matching your query.")}
          </p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
          {suggestions?.length ? (t("did_you_mean") || "Did you mean?") : (t("try_searching_for") || "Try searching for")}
        </p>
        <div className="flex flex-wrap gap-2">
          {chips.map((chip, idx) => {
            const label = chip.key ? (t(chip.key) || chip.text) : chip.text;
            return (
              <button
                key={idx}
                onClick={() => navigate("/chat", { state: { query: label } })}
                className="px-3 py-1.5 rounded-full text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
