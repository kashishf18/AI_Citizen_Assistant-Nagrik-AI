import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const CATEGORY_ICON = {
  agriculture: "🌾",
  health: "🏥",
  education: "🎓",
};

/**
 * SchemeResultCard — displays one eligible scheme with details, compare, and save actions.
 *
 * Props:
 *   scheme:          The full scheme object from /api/eligibility/recommend
 *   compareList:     Current array of scheme IDs selected for comparison
 *   onCompareToggle: Callback(schemeId) to add/remove from compare list
 */
export default function SchemeResultCard({ scheme, compareList, onCompareToggle }) {
  const { t } = useContext(AppContext);
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const icon = scheme.icon || CATEGORY_ICON[scheme.category] || "📋";
  const inCompare = compareList.includes(scheme.id);
  const compareDisabled = !inCompare && compareList.length >= 3;

  const handleCompare = () => {
    onCompareToggle(scheme.id);
    if (!inCompare && compareList.length + 1 >= 2) {
      // Navigate to compare screen once at least 2 schemes selected
      navigate("/compare", { state: { schemeIds: [...compareList, scheme.id] } });
    }
  };

  return (
    <div className="scheme-result-card">
      {/* Header */}
      <div className="card-header">
        <span className="card-icon">{icon}</span>
        <div className="card-title-group">
          <h2 className="card-title">{scheme.name}</h2>
          <span className="eligible-badge">✅ {t("eligible")}</span>
        </div>
      </div>

      {/* Personalized reason */}
      <p className="card-reason">{scheme.personalized_reason || scheme.benefit_summary}</p>

      {/* Action buttons */}
      <div className="card-actions">
        {/* Save — disabled, Phase 7 */}
        <button
          className="card-btn card-btn--disabled"
          disabled
          title={t("coming_soon")}
          aria-label={t("save")}
          style={{ minHeight: 48 }}
        >
          💾 {t("save")}
        </button>

        {/* Compare */}
        <button
          className={`card-btn${inCompare ? " card-btn--active" : ""}`}
          onClick={handleCompare}
          disabled={compareDisabled}
          aria-pressed={inCompare}
          title={compareDisabled ? t("compare_max_hint") : undefined}
          style={{ minHeight: 48 }}
        >
          ⚖️ {t("compare")}
        </button>

        {/* Details toggle */}
        <button
          className="card-btn"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          style={{ minHeight: 48 }}
        >
          📄 {t("details")}
        </button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="card-details">
          <p><strong>{t("benefit_label")}:</strong> {scheme.benefit_summary}</p>
          {scheme.required_documents?.length > 0 && (
            <div>
              <strong>{t("required_docs_label")}:</strong>
              <ul className="docs-list">
                {scheme.required_documents.map((d) => (
                  <li key={d}>{d.replace(/_/g, " ")}</li>
                ))}
              </ul>
            </div>
          )}
          {scheme.official_url && (
            <a
              href={scheme.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="official-link"
            >
              🔗 {t("official_link")}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
