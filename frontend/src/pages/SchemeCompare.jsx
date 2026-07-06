import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const CATEGORY_ICON = { agriculture: "🌾", health: "🏥", education: "🎓" };

export default function SchemeCompare() {
  const { t } = useContext(AppContext);
  const location = useLocation();
  const navigate = useNavigate();

  const schemeIds = location.state?.schemeIds || [];
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (schemeIds.length < 1) {
      navigate("/eligibility");
      return;
    }
    fetch(`${API_BASE_URL}/api/schemes/compare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scheme_ids: schemeIds }),
    })
      .then((r) => r.json())
      .then((data) => setSchemes(data.schemes || []))
      .catch(() => setError(t("error_generic")))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="typing-indicator" style={{ padding: "1rem" }}>{t("processing")}</p>;
  if (error) return <p className="error-banner">{error}</p>;

  const rows = [
    { key: "benefit_summary", label: t("benefit_label") },
    { key: "min_age",         label: t("min_age_label"),
      render: (v) => v != null ? v : "—" },
    { key: "max_age",         label: t("max_age_label"),
      render: (v) => v != null ? v : "—" },
    { key: "max_income",      label: t("max_income_label"),
      render: (v) => v != null ? `₹${Number(v).toLocaleString("en-IN")}` : t("no_limit") },
    { key: "required_documents", label: t("required_docs_label"),
      render: (v) => Array.isArray(v) ? v.map((d) => d.replace(/_/g, " ")).join(", ") : "—" },
    { key: "official_url",    label: t("official_link"),
      render: (v, scheme) => (
        <a href={v} target="_blank" rel="noopener noreferrer" className="official-link">
          {scheme.name}
        </a>
      )},
  ];

  return (
    <div className="compare-screen">
      <h1 className="compare-title">{t("compare_title")}</h1>

      <div className="compare-grid" style={{ gridTemplateColumns: `200px repeat(${schemes.length}, 1fr)` }}>
        {/* Header row */}
        <div className="compare-cell compare-cell--header" />
        {schemes.map((s) => (
          <div key={s.id} className="compare-cell compare-cell--header">
            <span className="compare-icon">{s.icon || CATEGORY_ICON[s.category] || "📋"}</span>
            <strong>{s.name}</strong>
          </div>
        ))}

        {/* Data rows */}
        {rows.map(({ key, label, render }) => (
          <>
            <div key={`label-${key}`} className="compare-cell compare-cell--label">{label}</div>
            {schemes.map((s) => (
              <div key={`${s.id}-${key}`} className="compare-cell">
                {render ? render(s[key], s) : (s[key] ?? "—")}
              </div>
            ))}
          </>
        ))}
      </div>

      <button
        className="btn-secondary"
        onClick={() => navigate(-1)}
        style={{ minHeight: 48, marginTop: "1rem" }}
      >
        ← {t("back")}
      </button>
    </div>
  );
}
