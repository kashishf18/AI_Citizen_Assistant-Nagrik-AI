import { CalendarClock } from "lucide-react";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

/**
 * ApplicationDeadlines — The backend /api/user/dashboard does not return
 * deadline data. This card shows an honest empty state until that data is available.
 */
export default function ApplicationDeadlinesCard() {
  const { t } = useContext(AppContext);
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <CalendarClock className="text-gray-300 dark:text-gray-600 mb-3" size={40} />
      <p className="text-gray-500 dark:text-gray-400 font-medium">{t("no_deadline_data") || "No deadline data available"}</p>
      <p className="text-sm text-gray-400 dark:text-gray-500 mt-1 max-w-xs">
        {t("deadline_coming_soon") || "Application deadline tracking will be available once the backend exposes this data."}
      </p>
    </div>
  );
}
