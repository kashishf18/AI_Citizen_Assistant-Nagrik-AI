import SourceBadge from "./SourceBadge";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";
import FeedbackWidget from "./FeedbackWidget";
import { ShieldAlert, CheckCircle2, Shield, Info } from "lucide-react";

// message.data: { answer, language, sources, confidence, abstained }
export default function AnswerCard({ message }) {
  const { t } = useContext(AppContext);
  const { data } = message;

  if (data.abstained) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm space-y-4">
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{data.answer}</p>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs font-semibold">
          <Info size={14} />
          {t("low_confidence_label")}
        </div>
      </div>
    );
  }

  const confidenceColors = {
    high: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800",
    medium: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800",
    low: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800"
  };

  const ConfidenceIcon = {
    high: CheckCircle2,
    medium: Shield,
    low: ShieldAlert
  }[data.confidence] || Info;

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm flex flex-col space-y-4 relative">
      <p className="text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">{data.answer}</p>
      
      <div className="flex flex-wrap items-center gap-2">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${confidenceColors[data.confidence] || confidenceColors.medium}`}>
          <ConfidenceIcon size={14} />
          {t(`confidence_${data.confidence}`)}
        </div>
        
        {data.sources?.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {data.sources.map((src, i) => (
              <SourceBadge key={i} source={src} />
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-gray-100 dark:border-gray-700 mt-2">
        <FeedbackWidget messageId={data.message_id} />
      </div>
    </div>
  );
}
