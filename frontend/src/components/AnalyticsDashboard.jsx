import { useState, useEffect } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function AnalyticsDashboard({ secret, token }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { "X-Admin-Secret": secret };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    fetch(`${API_BASE_URL}/api/admin/analytics`, { headers })
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, [secret, token]);

  if (loading) return <p>Loading analytics...</p>;
  if (!data) return <p>Failed to load analytics.</p>;

  const maxMentions = Math.max(...data.top_schemes.map(s => s[1]), 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      <h3>Analytics Dashboard</h3>
      
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        <div style={{ padding: 20, border: "1px solid #ccc", borderRadius: 8, flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{data.total_queries}</div>
          <div style={{ color: "#666" }}>Total Queries</div>
        </div>
        <div style={{ padding: 20, border: "1px solid #ccc", borderRadius: 8, flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: "2rem", fontWeight: "bold", color: data.satisfaction_pct >= 80 ? "green" : "inherit" }}>
            {data.satisfaction_pct !== null ? `${data.satisfaction_pct.toFixed(0)}%` : "N/A"}
          </div>
          <div style={{ color: "#666" }}>Satisfaction Rate ({data.total_feedback_count} ratings)</div>
        </div>
      </div>

      <div>
        <h4>Top Schemes (Mentions)</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
          {data.top_schemes.map(([name, count]) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 150, fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={name}>
                {name}
              </div>
              <div style={{ flex: 1, height: 20, background: "#eee", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(count / maxMentions) * 100}%`, background: "var(--color-primary)" }} />
              </div>
              <div style={{ width: 30, fontSize: "0.9rem", textAlign: "right" }}>{count}</div>
            </div>
          ))}
          {data.top_schemes.length === 0 && <p>No scheme mentions yet.</p>}
        </div>
      </div>
    </div>
  );
}
