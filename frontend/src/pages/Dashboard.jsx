import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { AuthContext } from "../context/AuthContext";
import SchemeResultCard from "../components/SchemeResultCard";
import ChecklistTracker from "../components/ChecklistTracker";
import AuthButton from "../components/AuthButton";
import AnswerCard from "../components/AnswerCard";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function Dashboard() {
  const { t } = useContext(AppContext);
  const { authHeaders } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState("saved_schemes");
  const [data, setData] = useState({ saved_schemes: [], chat_history: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/user/dashboard`, { headers: authHeaders })
      .then((r) => r.json())
      .then((res) => {
        setData(res);
      })
      .catch((err) => console.error("Dashboard fetch failed", err))
      .finally(() => setLoading(false));
  }, [authHeaders]);

  const handleUnsave = async (schemeId) => {
    try {
      await fetch(`${API_BASE_URL}/api/user/saved-schemes/${schemeId}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setData((prev) => ({
        ...prev,
        saved_schemes: prev.saved_schemes.filter((s) => s.id !== schemeId),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleChecklistUpdate = (schemeId, docType, checked) => {
    setData((prev) => ({
      ...prev,
      saved_schemes: prev.saved_schemes.map((s) => {
        if (s.id === schemeId) {
          return { ...s, checklist: { ...s.checklist, [docType]: checked } };
        }
        return s;
      }),
    }));
  };

  const renderTabs = () => (
    <div className="dashboard-tabs">
      {[
        { id: "saved_schemes", label: t("tab_saved_schemes"), icon: "🔖" },
        { id: "checklist", label: t("tab_checklist"), icon: "✅" },
        { id: "history", label: t("tab_history"), icon: "💬" },
        { id: "profile", label: t("tab_profile"), icon: "👤" },
      ].map((tab) => (
        <button
          key={tab.id}
          className={`tab-btn ${activeTab === tab.id ? "tab-btn--active" : ""}`}
          onClick={() => setActiveTab(tab.id)}
          style={{ minHeight: 48 }}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span className="tab-label">{tab.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="dashboard-screen">
      <h1 className="dashboard-title">{t("dashboard_title")}</h1>
      {renderTabs()}

      <div className="dashboard-content">
        {loading ? (
          <p className="typing-indicator">{t("processing")}</p>
        ) : (
          <>
            {/* SAVED SCHEMES TAB */}
            {activeTab === "saved_schemes" && (
              <div className="tab-pane">
                {data.saved_schemes.length === 0 ? (
                  <p>{t("no_saved_schemes")}</p>
                ) : (
                  <div className="saved-schemes-list">
                    {data.saved_schemes.map((scheme) => (
                      <div key={scheme.id} className="saved-scheme-wrapper">
                        <SchemeResultCard
                          scheme={scheme}
                          compareList={[]}
                          onCompareToggle={() => {}}
                        />
                        <button
                          className="btn-remove"
                          onClick={() => handleUnsave(scheme.id)}
                          style={{ minHeight: 48, marginTop: "8px", width: "100%" }}
                        >
                          ❌ {t("remove")}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CHECKLIST TAB */}
            {activeTab === "checklist" && (
              <div className="tab-pane">
                {data.saved_schemes.length === 0 ? (
                  <p>{t("no_saved_schemes")}</p>
                ) : (
                  <div className="checklist-list">
                    {data.saved_schemes.map((scheme) => (
                      <div key={scheme.id} className="checklist-card">
                        <h3>{scheme.name}</h3>
                        <ChecklistTracker
                          schemeId={scheme.id}
                          requiredDocs={scheme.required_documents}
                          checklist={scheme.checklist}
                          onUpdate={handleChecklistUpdate}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* HISTORY TAB */}
            {activeTab === "history" && (
              <div className="tab-pane">
                {data.chat_history.length === 0 ? (
                  <p>{t("no_history")}</p>
                ) : (
                  <div className="history-list">
                    {data.chat_history.map((session) => (
                      <details key={session.session_id} className="history-session">
                        <summary className="history-summary" style={{ minHeight: 48 }}>
                          {new Date(session.created_at).toLocaleString()} ({session.messages.length} msgs)
                        </summary>
                        <div className="history-messages">
                          {session.messages.map((m) => (
                            <div key={m.id} className={`chat-message ${m.role}`}>
                              {m.role === "assistant" ? (
                                <AnswerCard answer={m.content} sources={m.sources} />
                              ) : (
                                <div className="user-bubble">{m.content}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="tab-pane">
                <AuthButton />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
