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
    <div className="checklist-tracker">
      {requiredDocs.map((docType) => {
        const isChecked = !!checklist[docType];
        return (
          <label key={docType} className={`checklist-item ${isChecked ? "checklist-item--done" : ""}`}>
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => toggleDoc(docType, isChecked)}
              className="checklist-checkbox"
            />
            <span className="checklist-label">{docType.replace(/_/g, " ")}</span>
          </label>
        );
      })}
    </div>
  );
}
