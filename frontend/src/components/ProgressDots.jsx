import { useContext } from "react";
import { AppContext } from "../context/AppContext";

/**
 * ProgressDots — shows "Question N of Total" with visual dot indicators.
 * Each dot is a filled circle for completed/current, outline for upcoming.
 */
export default function ProgressDots({ current, total }) {
  const { t } = useContext(AppContext);

  return (
    <div className="flex flex-col items-center gap-3 w-full" aria-label={`Question ${current} of ${total}`}>
      <span className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
        {current} / {total}
      </span>
      <div className="flex items-center gap-2" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              i < current - 1
                ? "w-2.5 bg-blue-600 dark:bg-blue-500" // done
                : i === current - 1
                ? "w-6 bg-blue-600 dark:bg-blue-500" // current
                : "w-2.5 bg-gray-200 dark:bg-gray-700" // upcoming
            }`}
          />
        ))}
      </div>
    </div>
  );
}
