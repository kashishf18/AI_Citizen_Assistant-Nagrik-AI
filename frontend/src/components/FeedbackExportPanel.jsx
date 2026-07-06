import { useState, useEffect } from "react";
import * as json2csv from "json2csv";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function FeedbackExportPanel({ secret, token }) {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { "X-Admin-Secret": secret };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    fetch(`${API_BASE_URL}/api/admin/feedback/export`, { headers })
      .then(r => r.json())
      .then(d => setFeedback(d.feedback || []))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, [secret, token]);

  const handleExport = () => {
    if (feedback.length === 0) return alert("No data to export");
    try {
      const csv = json2csv.parse(feedback);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', 'feedback_export.csv');
      a.click();
    } catch (err) {
      console.error(err);
      alert("Export failed");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>User Feedback</h3>
        <button className="btn-primary" onClick={handleExport} disabled={feedback.length === 0} style={{ padding: "8px 16px" }}>
          📥 Download CSV
        </button>
      </div>

      {loading ? <p>Loading...</p> : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #ccc" }}>
                <th style={{ padding: 8 }}>Date</th>
                <th style={{ padding: 8 }}>Rating</th>
                <th style={{ padding: 8 }}>Comment</th>
                <th style={{ padding: 8 }}>User ID</th>
              </tr>
            </thead>
            <tbody>
              {feedback.map(f => (
                <tr key={f.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: 8 }}>{new Date(f.created_at).toLocaleString()}</td>
                  <td style={{ padding: 8, fontSize: "1.2rem" }}>{f.rating > 0 ? "👍" : "👎"}</td>
                  <td style={{ padding: 8 }}>{f.comment || "-"}</td>
                  <td style={{ padding: 8, color: "#666" }}>{f.user_id.split("-")[0]}...</td>
                </tr>
              ))}
              {feedback.length === 0 && <tr><td colSpan={4} style={{ padding: 8, textAlign: "center" }}>No feedback recorded.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
