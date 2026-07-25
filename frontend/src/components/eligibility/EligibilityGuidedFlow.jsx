import { useContext, useState } from "react";
import { AppContext } from "../../context/AppContext";
import ProgressDots from "../ProgressDots";
import ChoiceButtons from "../ChoiceButtons";
import { ArrowLeft, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BOOLEAN_OPTIONS = (t) => [
  { value: true, label: t("yes") },
  { value: false, label: t("no") },
];

export default function EligibilityGuidedFlow({
  profile,
  currentQuestion,
  questionNumber,
  totalQuestions,
  history,
  loading,
  error,
  onAnswer,
  onBack,
}) {
  const { t } = useContext(AppContext);
  const [inputValue, setInputValue] = useState("");

  const handleNext = () => {
    if (inputValue.trim()) {
      onAnswer(
        currentQuestion.type === "number"
          ? Number(inputValue)
          : inputValue.trim()
      );
      setInputValue("");
    }
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto w-full">
      <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">
        {t("eligibility_title")}
      </h1>

      {currentQuestion && (
        <div className="mb-8">
          <ProgressDots current={questionNumber} total={totalQuestions} />
        </div>
      )}

      {loading && !currentQuestion && (
        <div className="flex items-center justify-center py-12 gap-3 text-gray-500 dark:text-gray-400">
          <Loader2 size={24} className="animate-spin" />
          <p className="font-medium">{t("processing")}</p>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl mb-6">
          <AlertCircle size={20} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <AnimatePresence mode="wait">
        {currentQuestion && !loading && (
          <motion.div
            key={currentQuestion.field}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-6"
          >
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100 leading-snug">
              {t(currentQuestion.prompt_key)}
            </h2>

            {/* Boolean options */}
            {currentQuestion.type === "boolean" && (
              <ChoiceButtons
                options={BOOLEAN_OPTIONS(t)}
                onSelect={(val) => { onAnswer(val); setInputValue(""); }}
                selected={profile[currentQuestion.field]}
              />
            )}

            {/* Choice options */}
            {currentQuestion.type === "choice" && (
              <ChoiceButtons
                options={(currentQuestion.options || []).map((v) => ({
                  value: v,
                  label: t(`occ_${v}`) !== `occ_${v}` ? t(`occ_${v}`) : v.replace(/_/g, " "),
                }))}
                onSelect={(val) => { onAnswer(val); setInputValue(""); }}
                selected={profile[currentQuestion.field]}
              />
            )}

            {/* Text / Number options */}
            {(currentQuestion.type === "text" || currentQuestion.type === "number") && (
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type={currentQuestion.type === "number" ? "number" : "text"}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t("type_answer")}
                  className="flex-1 h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-shadow"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && inputValue.trim()) {
                      handleNext();
                    }
                  }}
                />
                <button
                  onClick={handleNext}
                  disabled={!inputValue.trim()}
                  className="h-12 px-6 flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-md"
                >
                  {t("next")}
                  <ArrowRight size={18} />
                </button>
              </div>
            )}

            {/* Back button */}
            {history.length > 0 && (
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={onBack}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md px-2 py-1 -ml-2"
                >
                  <ArrowLeft size={16} />
                  {t("back")}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
