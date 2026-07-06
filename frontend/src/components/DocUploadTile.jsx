import { useContext, useRef, useState } from "react";
import { AppContext } from "../context/AppContext";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

/**
 * DocUploadTile — one tile per required document type.
 *
 * Props:
 *   docType:          "aadhaar" | "land_record" | "income_certificate" etc.
 *   label:            Human-readable label (from i18n via parent)
 *   schemeId:         Currently selected scheme ID
 *   uploadedDocTypes: Array of doc types already uploaded this session
 *   onUploaded:       Callback(responseData) when upload succeeds
 */
export default function DocUploadTile({ docType, label, schemeId, uploadedDocTypes, onUploaded }) {
  const { t } = useContext(AppContext);
  const [status, setStatus] = useState("idle"); // idle | uploading | success | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef(null);

  const alreadyUploaded = uploadedDocTypes.includes(docType);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus("uploading");
    setErrorMsg("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("scheme_id", schemeId);
    formData.append("already_uploaded", uploadedDocTypes.join(","));

    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || t("upload_failed"));
      }

      const data = await res.json();
      setResult(data);
      setStatus("success");
      onUploaded(data);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || t("upload_failed"));
    }

    // Reset file input so the same file can be re-uploaded if needed
    e.target.value = "";
  };

  return (
    <div className={`doc-upload-tile${alreadyUploaded || status === "success" ? " doc-upload-tile--done" : ""}`}>
      <button
        className="doc-upload-btn"
        onClick={() => inputRef.current?.click()}
        disabled={status === "uploading"}
        aria-label={`${alreadyUploaded ? "✅ " : ""}${t("upload")} ${label}`}
        style={{ minHeight: 48, minWidth: 48 }}
      >
        {alreadyUploaded || status === "success" ? "✅" : "📤"} {label}
      </button>

      {/* Hidden file input — capture="environment" opens rear camera on mobile */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        hidden
        onChange={handleFile}
      />

      {status === "uploading" && (
        <span className="doc-tile-status">{t("processing")}</span>
      )}
      {status === "error" && (
        <span className="doc-tile-status doc-tile-status--error">{errorMsg}</span>
      )}
      {status === "success" && result?.extracted_fields && Object.keys(result.extracted_fields).length > 0 && (
        <ul className="extracted-fields">
          {Object.entries(result.extracted_fields).map(([k, v]) => (
            <li key={k}>
              <span className="field-key">{k.replace(/_/g, " ")}:</span>{" "}
              <span className="field-value">{v}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
