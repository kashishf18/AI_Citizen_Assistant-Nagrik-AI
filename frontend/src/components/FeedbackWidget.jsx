import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function FeedbackWidget({ messageId }) {
  const { authHeaders } = useContext(AuthContext);
  const [submitted, setSubmitted] = useState(null); // null | 1 | -1

  const sendFeedback = async (rating) => {
    setSubmitted(rating);
    try {
      await fetch(`${API_BASE_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ message_id: messageId, rating }),
      });
    } catch (err) {
      console.error("Feedback error", err);
    }
  };

  if (!messageId) return null;

  return (
    <div className="feedback-widget" style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
      <button 
        onClick={() => sendFeedback(1)} 
        disabled={submitted !== null} 
        style={{ minHeight: 40, minWidth: 40, cursor: submitted === null ? "pointer" : "default", background: "none", border: "1px solid var(--color-border)", borderRadius: 8 }}
      >
        {submitted === 1 ? "👍" : "🤍👍"}
      </button>
      <button 
        onClick={() => sendFeedback(-1)} 
        disabled={submitted !== null} 
        style={{ minHeight: 40, minWidth: 40, cursor: submitted === null ? "pointer" : "default", background: "none", border: "1px solid var(--color-border)", borderRadius: 8 }}
      >
        {submitted === -1 ? "👎" : "🤍👎"}
      </button>
    </div>
  );
}
