import { useContext } from "react";
import { AppContext } from "../context/AppContext";

/**
 * ProgressDots — shows "Question N of Total" with visual dot indicators.
 * Each dot is a filled circle for completed/current, outline for upcoming.
 */
export default function ProgressDots({ current, total }) {
  const { t } = useContext(AppContext);

  return (
    <div className="progress-dots" aria-label={`Question ${current} of ${total}`}>
      <span className="progress-text">{current} / {total}</span>
      <div className="dots-row" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`dot ${i < current ? "dot--done" : i === current - 1 ? "dot--current" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
