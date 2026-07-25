import { useContext, useRef, useState } from "react";
import { AppContext } from "../context/AppContext";
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

/**
 * DocUploadTile — one tile per required document type.
 */
export default function DocUploadTile({ docType, label, schemeId, uploadedDocTypes, onUploaded }) {
  const { t } = useContext(AppContext);
  const [status, setStatus] = useState("idle"); // idle | uploading | success | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef(null);

  const alreadyUploaded = uploadedDocTypes.includes(docType);
  const isSuccess = alreadyUploaded || status === "success";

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
    <div className={`p-4 rounded-xl border-2 transition-all ${
      isSuccess
        ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30"
        : status === "error"
        ? "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30"
        : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700"
    }`}>
      <button
        className={`w-full flex items-center justify-between min-h-[48px] rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed`}
        onClick={() => inputRef.current?.click()}
        disabled={status === "uploading"}
        aria-label={`${isSuccess ? "✅ " : ""}${t("upload")} ${label}`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            isSuccess ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
            : "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
          }`}>
            {isSuccess ? <CheckCircle2 size={20} /> : <UploadCloud size={20} />}
          </div>
          <span className={`font-semibold text-left ${isSuccess ? "text-green-800 dark:text-green-300" : "text-gray-800 dark:text-gray-200"}`}>
            {label}
          </span>
        </div>
        {status === "uploading" && <Loader2 size={18} className="animate-spin text-blue-500 shrink-0" />}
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

      <AnimatePresence>
        {status === "error" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 flex items-start gap-2 text-sm text-red-600 dark:text-red-400 font-medium overflow-hidden"
          >
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <p>{errorMsg}</p>
          </motion.div>
        )}

        {status === "success" && result?.extracted_fields && Object.keys(result.extracted_fields).length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-4 pt-3 border-t border-green-100 dark:border-green-900/30 overflow-hidden"
          >
            <p className="text-xs font-bold text-green-700 dark:text-green-400 uppercase tracking-wide mb-2">
              Extracted Data
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.entries(result.extracted_fields).map(([k, v]) => (
                <li key={k} className="text-sm bg-white/50 dark:bg-black/20 p-2 rounded-lg break-words">
                  <span className="text-gray-500 dark:text-gray-400 block text-xs capitalize">{k.replace(/_/g, " ")}</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{v}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
