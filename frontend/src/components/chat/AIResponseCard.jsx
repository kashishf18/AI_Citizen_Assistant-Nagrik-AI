import { motion } from "framer-motion";
import { ThumbsUp, ThumbsDown, ExternalLink, FileText, AlertCircle, Globe } from "lucide-react";
import { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { AppContext } from "../../context/AppContext";
import SchemeResponseRenderer from "./SchemeResponseRenderer";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const CONFIDENCE_CONFIG = {
  high: { label: "High Confidence", color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-900/20", dot: "bg-green-500" },
  medium: { label: "Medium Confidence", color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-50 dark:bg-yellow-900/20", dot: "bg-yellow-500" },
  low: { label: "Low Confidence", color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-900/20", dot: "bg-red-500" },
};

// ─── Source validation ────────────────────────────────────────────────────────
// Returns true only for real, navigable HTTP(S) URLs.
// Rejects: plain filenames, PLACEHOLDER-*, localhost, 127.0.0.1, example.com, etc.
function isRealUrl(value) {
  if (!value || typeof value !== "string") return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false; // not a URL at all (e.g. bare filename)
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;

  const host = url.hostname.toLowerCase();
  // Block local / fake / placeholder hosts
  const blocked = [
    "localhost", "127.0.0.1", "0.0.0.0", "example.com",
    "example.org", "example.net", "placeholder.com", "test.com",
  ];
  if (blocked.some((b) => host === b || host.endsWith(`.${b}`))) return false;

  // Must contain at least one dot (ruling out bare hostnames)
  if (!host.includes(".")) return false;

  return true;
}

// Derive a display label from a URL
function urlLabel(urlStr) {
  try {
    const url = new URL(urlStr);
    // Strip www. prefix for cleaner display
    return url.hostname.replace(/^www\./, "");
  } catch {
    return urlStr;
  }
}

// ─── Feedback buttons ─────────────────────────────────────────────────────────
function FeedbackButtons({ messageId }) {
  const { authHeaders } = useContext(AuthContext);
  const { t } = useContext(AppContext);
  const [submitted, setSubmitted] = useState(null);

  const sendFeedback = async (rating) => {
    if (submitted !== null) return;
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
    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
      <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">{t("was_this_helpful") || "Was this helpful?"}</span>
      <button
        onClick={() => sendFeedback(1)}
        disabled={submitted !== null}
        aria-label="Thumbs up"
        className={`p-1.5 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          submitted === 1
            ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            : "text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 disabled:opacity-40 disabled:cursor-not-allowed"
        }`}
      >
        <ThumbsUp size={16} />
      </button>
      <button
        onClick={() => sendFeedback(-1)}
        disabled={submitted !== null}
        aria-label="Thumbs down"
        className={`p-1.5 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          submitted === -1
            ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
            : "text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-40 disabled:cursor-not-allowed"
        }`}
      >
        <ThumbsDown size={16} />
      </button>
      {submitted !== null && (
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">{t("thanks_for_feedback") || "Thanks for your feedback!"}</span>
      )}
    </div>
  );
}

// ─── Official Sources block ───────────────────────────────────────────────────
function OfficialSources({ sources }) {
  const { t } = useContext(AppContext);
  // Filter to only verified, real URLs — drop filenames and placeholders
  const realSources = (sources ?? [])
    .map((src) => src.official_url || src.document)
    .filter(isRealUrl)
    // Deduplicate
    .filter((url, i, arr) => arr.indexOf(url) === i);

  return (
    <div className="pt-1">
      <div className="flex items-center gap-1.5 mb-2">
        <Globe size={13} className="text-gray-400 dark:text-gray-500" />
        <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
          {t("official_sources") || "Official Sources"}
        </span>
      </div>

      {realSources.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {realSources.map((url, i) => (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs border border-blue-100 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 hover:border-blue-300 dark:hover:border-blue-700 transition-colors font-medium"
            >
              <ExternalLink size={11} />
              {urlLabel(url)}
            </a>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400 dark:text-gray-500 italic">
          {t("no_official_source") || "Official link not yet added to our database"}
        </p>
      )}
    </div>
  );
}

// ─── Main card ────────────────────────────────────────────────────────────────
export default function AIResponseCard({ message }) {
  const { t } = useContext(AppContext);
  const { data } = message;
  const conf = CONFIDENCE_CONFIG[data.confidence] ?? CONFIDENCE_CONFIG.medium;

  // Abstained / no-scheme variant
  if (data.abstained) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-2xl p-5"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="text-orange-500 mt-0.5 shrink-0" size={20} />
          <div>
            <p className="text-sm font-semibold text-orange-800 dark:text-orange-200 mb-1">{t("could_not_find_info") || "Could Not Find Official Information"}</p>
            <p className="text-sm text-orange-700 dark:text-orange-300 leading-relaxed">{data.answer}</p>
          </div>
        </div>
        <FeedbackButtons messageId={data.message_id} />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm space-y-4"
    >
      {/* Structured answer */}
      <SchemeResponseRenderer answer={data.answer} />

      {/* Confidence badge intentionally hidden from end users */}

      {/* Official Sources — only real verified URLs shown */}
      <OfficialSources sources={data.sources} />

      {/* Feedback */}
      <FeedbackButtons messageId={data.message_id} />
    </motion.div>
  );
}

