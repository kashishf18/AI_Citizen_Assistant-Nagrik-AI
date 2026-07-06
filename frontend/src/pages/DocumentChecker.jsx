import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import DocUploadTile from "../components/DocUploadTile";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Human-readable labels for each document type (i18n key → fallback)
const DOC_TYPE_LABELS = {
  aadhaar: "doc_type_aadhaar",
  income_certificate: "doc_type_income_certificate",
  land_record: "doc_type_land_record",
  ration_card: "doc_type_ration_card",
  caste_certificate: "doc_type_caste_certificate",
};

export default function DocumentChecker() {
  const { t } = useContext(AppContext);

  const [schemes, setSchemes] = useState({});
  const [requiredDocs, setRequiredDocs] = useState({});
  const [selectedScheme, setSelectedScheme] = useState("");
  const [uploadedDocTypes, setUploadedDocTypes] = useState([]);
  const [missingDocs, setMissingDocs] = useState([]);
  const [loadingSchemes, setLoadingSchemes] = useState(true);

  // Fetch available schemes from backend on mount
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/documents/schemes`)
      .then((r) => r.json())
      .then((data) => {
        setSchemes(data.schemes || {});
        setRequiredDocs(data.required_docs || {});
        const firstScheme = Object.keys(data.schemes || {})[0] || "";
        setSelectedScheme(firstScheme);
        setMissingDocs(data.required_docs?.[firstScheme] || []);
      })
      .catch(() => {
        // Fallback static data if backend is unreachable
        const fallback = {
          "pm-kisan": "PM-KISAN",
          "ayushman-bharat": "Ayushman Bharat",
          "post-matric-scholarship": "Post-Matric Scholarship",
        };
        const fallbackDocs = {
          "pm-kisan": ["aadhaar", "land_record"],
          "ayushman-bharat": ["aadhaar", "ration_card"],
          "post-matric-scholarship": ["aadhaar", "income_certificate", "caste_certificate"],
        };
        setSchemes(fallback);
        setRequiredDocs(fallbackDocs);
        setSelectedScheme("pm-kisan");
        setMissingDocs(fallbackDocs["pm-kisan"]);
      })
      .finally(() => setLoadingSchemes(false));
  }, []);

  const handleSchemeChange = (schemeId) => {
    setSelectedScheme(schemeId);
    setUploadedDocTypes([]);
    setMissingDocs(requiredDocs[schemeId] || []);
  };

  const handleUploaded = (responseData) => {
    if (responseData.detected_doc_type) {
      setUploadedDocTypes((prev) =>
        prev.includes(responseData.detected_doc_type)
          ? prev
          : [...prev, responseData.detected_doc_type]
      );
    }
    setMissingDocs(responseData.missing_documents || []);
  };

  const requiredForScheme = requiredDocs[selectedScheme] || [];
  const allComplete = selectedScheme && missingDocs.length === 0 && uploadedDocTypes.length > 0;

  return (
    <div className="document-checker-screen">
      {/* ── Prominent Disclaimer Banner (trust requirement, not decoration) ── */}
      <div className="disclaimer-banner" role="alert">
        <span className="disclaimer-icon">ℹ️</span>
        <p>{t("document_checker_disclaimer")}</p>
      </div>

      <h1 className="doc-checker-title">{t("document_checker_title")}</h1>

      {/* ── Scheme selector ── */}
      <section className="scheme-selector">
        <p className="scheme-label">{t("select_scheme")}</p>
        {loadingSchemes ? (
          <p>{t("processing")}</p>
        ) : (
          <div className="scheme-buttons">
            {Object.entries(schemes).map(([id, label]) => (
              <button
                key={id}
                className={`scheme-btn${selectedScheme === id ? " scheme-btn--active" : ""}`}
                onClick={() => handleSchemeChange(id)}
                style={{ minHeight: 48 }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ── Upload tiles ── */}
      {selectedScheme && (
        <section className="doc-tiles">
          {requiredForScheme.map((docType) => (
            <DocUploadTile
              key={docType}
              docType={docType}
              label={t(DOC_TYPE_LABELS[docType] || docType)}
              schemeId={selectedScheme}
              uploadedDocTypes={uploadedDocTypes}
              onUploaded={handleUploaded}
            />
          ))}
        </section>
      )}

      {/* ── Missing documents summary ── */}
      {selectedScheme && (
        <section className="missing-docs-summary">
          {allComplete ? (
            <div className="all-complete-banner">
              <p className="all-complete-text">✅ {t("all_documents_complete")}</p>
              <p className="completeness-reminder">{t("completeness_not_eligibility_reminder")}</p>
            </div>
          ) : missingDocs.length > 0 ? (
            <div className="missing-docs-list">
              <p className="missing-label">{t("missing_documents_label")}:</p>
              <ul>
                {missingDocs.map((d) => (
                  <li key={d}>{t(DOC_TYPE_LABELS[d] || d)}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
