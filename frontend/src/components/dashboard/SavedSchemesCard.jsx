import { Bookmark } from "lucide-react";
import SchemeResultCard from "../cards/SchemeResultCard";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

export default function SavedSchemesCard({ schemes, onUnsave }) {
  const { t } = useContext(AppContext);

  if (schemes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <Bookmark className="text-gray-300 dark:text-gray-600 mb-3" size={40} />
        <p className="text-gray-500 dark:text-gray-400 font-medium">{t("no_saved_schemes") || "No saved schemes yet"}</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          {t("save_schemes_hint") || "Save schemes from the AI chat or eligibility checker to track them here."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {schemes.map((scheme) => (
        <SchemeResultCard
          key={scheme.id}
          scheme={scheme}
          compareList={[]}
          onCompareToggle={() => {}}
          onUnsave={onUnsave}
        />
      ))}
    </div>
  );
}
