import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import AdminDocList from "../components/AdminDocList";
import AnalyticsDashboard from "../components/AnalyticsDashboard";
import FeedbackExportPanel from "../components/FeedbackExportPanel";

export default function Admin() {
  const { session } = useContext(AuthContext);
  const [secret, setSecret] = useState(sessionStorage.getItem("adminSecret") || "");
  const [unlocked, setUnlocked] = useState(!!sessionStorage.getItem("adminSecret") || !!session);
  const [activeTab, setActiveTab] = useState("documents");

  const handleLogin = (e) => {
    e.preventDefault();
    sessionStorage.setItem("adminSecret", secret);
    setUnlocked(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("adminSecret");
    setSecret("");
    setUnlocked(false);
  };

  if (!unlocked) {
    return (
      <div style={{ padding: 20, maxWidth: 400, margin: "0 auto" }}>
        <h2>Admin Access</h2>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input
            type="password"
            placeholder="Enter Admin Secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            style={{ padding: 10, fontSize: "1rem" }}
          />
          <button type="submit" className="btn-primary" style={{ padding: 10 }}>Unlock</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ padding: 20, height: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Admin Panel</h2>
        {!session && <button className="btn-secondary" onClick={handleLogout}>Lock</button>}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button
          className={`tab-btn ${activeTab === "documents" ? "tab-btn--active" : ""}`}
          onClick={() => setActiveTab("documents")}
        >
          📄 Documents
        </button>
        <button
          className={`tab-btn ${activeTab === "analytics" ? "tab-btn--active" : ""}`}
          onClick={() => setActiveTab("analytics")}
        >
          📊 Analytics
        </button>
        <button
          className={`tab-btn ${activeTab === "feedback" ? "tab-btn--active" : ""}`}
          onClick={() => setActiveTab("feedback")}
        >
          💬 Feedback
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", border: "1px solid var(--color-border)", padding: 20, borderRadius: 8 }}>
        {activeTab === "documents" && <AdminDocList secret={secret} token={session?.access_token} />}
        {activeTab === "analytics" && <AnalyticsDashboard secret={secret} token={session?.access_token} />}
        {activeTab === "feedback" && <FeedbackExportPanel secret={secret} token={session?.access_token} />}
      </div>
    </div>
  );
}
