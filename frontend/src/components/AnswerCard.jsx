import SourceBadge from "./SourceBadge";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";
import FeedbackWidget from "./FeedbackWidget";

const CONFIDENCE_COLOR = { high: "var(--color-confidence-high)", medium: "var(--color-confidence-medium)", low: "var(--color-confidence-low)" };

// message.data: { answer, language, sources, confidence, abstained }
export default function AnswerCard({ message }) {
  const { t } = useContext(AppContext);
  const { data } = message;

  if (data.abstained) {
    return (
      <div className="answer-card answer-card--abstained">
        <p>{data.answer}</p>
        <span className="confidence-tag confidence-tag--low">
          {t("low_confidence_label")}
        </span>
      </div>
    );
  }

  return (
    <div className="answer-card">
      <p>{data.answer}</p>
      <div
        className="confidence-tag"
        style={{ color: CONFIDENCE_COLOR[data.confidence] }}
      >
        {t(`confidence_${data.confidence}`)}
      </div>
      {data.sources?.length > 0 && (
        <div className="source-list">
          {data.sources.map((src, i) => (
            <SourceBadge key={i} source={src} />
          ))}
        </div>
      )}
      <FeedbackWidget messageId={data.message_id} />
    </div>
  );
}
