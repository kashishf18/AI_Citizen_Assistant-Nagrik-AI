import { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import SchemeResultCard from "../cards/SchemeResultCard";
import { Info, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function EligibilityResults({ results, compareList, onCompareToggle, onRestart }) {
  const { t } = useContext(AppContext);

  return (
    <div className="flex flex-col h-full space-y-6 max-w-3xl mx-auto w-full pb-8">
      {/* Disclaimer */}
      <div className="flex items-start gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 text-blue-800 dark:text-blue-300 text-sm" role="alert">
        <Info className="shrink-0 mt-0.5" size={18} />
        <p>{t("eligibility_disclaimer")}</p>
      </div>

      <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
        {t("results_title")}
      </h1>

      {results.recommendations.length === 0 && (
        <p className="text-gray-500 dark:text-gray-400 font-medium text-center py-8">
          {t("no_eligible_schemes")}
        </p>
      )}

      <div className="space-y-4">
        <AnimatePresence>
          {results.recommendations.map((scheme) => (
            <motion.div
              key={scheme.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              layout
            >
              <SchemeResultCard
                scheme={scheme}
                compareList={compareList}
                onCompareToggle={onCompareToggle}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Not-eligible schemes */}
      {results.not_eligible?.length > 0 && (
        <details className="mt-6 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden group">
          <summary className="cursor-pointer font-semibold text-gray-700 dark:text-gray-300 px-5 py-4 flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-blue-500">
            <span>{t("not_eligible_label")} ({results.not_eligible.length})</span>
            <svg
              className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform"
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="px-5 pb-5 pt-2 border-t border-gray-200 dark:border-gray-700 space-y-3">
            {results.not_eligible.map((s) => (
              <div key={s.id} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-4 rounded-lg shadow-sm">
                <strong className="text-sm text-gray-900 dark:text-white block mb-2">{s.name}</strong>
                <ul className="space-y-1 list-disc list-inside text-sm text-gray-600 dark:text-gray-400">
                  {s.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      )}

      <button
        className="w-full sm:w-auto self-start flex items-center justify-center gap-2 px-6 py-3 mt-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        onClick={onRestart}
      >
        <RotateCcw size={18} />
        {t("restart")}
      </button>
    </div>
  );
}
