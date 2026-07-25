import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

/**
 * ChecklistTracker — Renders a checkbox list for required documents.
 * Persists toggles to the backend.
 */
export default function ChecklistTracker({ schemeId, requiredDocs, checklist, onUpdate }) {
  const { authHeaders } = useContext(AuthContext);

  const toggleDoc = async (docType, currentStatus) => {
    const newStatus = !currentStatus;
    // Optimistic UI update
    onUpdate(schemeId, docType, newStatus);

    try {
      await fetch(`${API_BASE_URL}/api/user/saved-schemes/${schemeId}/checklist`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ doc_type: docType, checked: newStatus }),
      });
    } catch (err) {
      // Revert on error
      console.error("Failed to sync checklist", err);
      onUpdate(schemeId, docType, currentStatus);
    }
  };

  if (!requiredDocs || requiredDocs.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 mt-3">
      {requiredDocs.map((docType) => {
        const isChecked = !!checklist[docType];
        return (
          <label 
            key={docType} 
            className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-1 ${
              isChecked 
                ? "bg-green-50/50 dark:bg-green-900/10 hover:bg-green-50 dark:hover:bg-green-900/20" 
                : "bg-gray-50/50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => toggleDoc(docType, isChecked)}
              className="w-5 h-5 text-blue-600 dark:text-blue-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 focus:ring-2 dark:focus:ring-offset-gray-900 transition-all cursor-pointer"
            />
            <span className={`text-sm font-medium capitalize transition-colors ${
              isChecked 
                ? "text-green-800 dark:text-green-400 line-through opacity-70" 
                : "text-gray-700 dark:text-gray-300"
            }`}>
              {docType.replace(/_/g, " ")}
            </span>
          </label>
        );
      })}
    </div>
  );
}
