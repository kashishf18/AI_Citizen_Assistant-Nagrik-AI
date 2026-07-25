import { CheckSquare } from "lucide-react";
import ChecklistTracker from "../ChecklistTracker";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

/**
 * ProgressTrackerCard — Uses checklist data from saved_schemes (real backend data).
 * Each scheme's required_documents and checklist object come from /api/user/dashboard.
 */
export default function ProgressTrackerCard({ schemes, onChecklistUpdate }) {
  const { t } = useContext(AppContext);
  const schemesWithDocs = schemes.filter(s => s.required_documents?.length > 0);

  if (schemesWithDocs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <CheckSquare className="text-gray-300 dark:text-gray-600 mb-3" size={40} />
        <p className="text-gray-500 dark:text-gray-400 font-medium">{t("no_doc_checklists") || "No document checklists yet"}</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          {t("save_scheme_start") || "Save a scheme to start tracking your document checklist."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {schemesWithDocs.map((scheme) => {
        const total = scheme.required_documents.length;
        const done = Object.values(scheme.checklist || {}).filter(Boolean).length;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;

        return (
          <div key={scheme.id} className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{scheme.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {done}/{total} {t("documents_ready") || "documents ready"}
                </p>
              </div>
              <span className={`text-sm font-bold ${pct === 100 ? "text-green-600" : "text-blue-600"}`}>
                {pct}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mb-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${pct === 100 ? "bg-green-500" : "bg-blue-500"}`}
                style={{ width: `${pct}%` }}
              />
            </div>

            <ChecklistTracker
              schemeId={scheme.id}
              requiredDocs={scheme.required_documents}
              checklist={scheme.checklist || {}}
              onUpdate={onChecklistUpdate}
            />
          </div>
        );
      })}
    </div>
  );
}
