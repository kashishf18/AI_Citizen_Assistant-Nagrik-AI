import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { AuthContext } from "../../context/AuthContext";
import {
  BookmarkPlus, BookmarkCheck, GitCompare, ExternalLink,
  ChevronDown, ChevronUp, FileText, Tag, CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const CATEGORY_ICON = {
  agriculture: "🌾", health: "🏥", education: "🎓", housing: "🏠",
  employment: "💼", women: "👩", startup: "🚀", senior: "🧓",
};

const CATEGORY_COLOR = {
  agriculture: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  health: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  education: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  housing: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
  employment: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  women: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  startup: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  senior: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300",
};

/**
 * SchemeResultCard — Material-style card for one eligible scheme.
 *
 * Props (from /api/eligibility/recommend):
 *   scheme: {
 *     id, name, icon?, category, personalized_reason, benefit_summary,
 *     required_documents[], official_url?, eligibility_score?
 *   }
 *   compareList: string[]        — current IDs selected for compare
 *   onCompareToggle: (id) => void
 *   onUnsave?: (id) => void      — optional; present in dashboard
 */
export default function SchemeResultCard({ scheme, compareList, onCompareToggle, onUnsave }) {
  const { t } = useContext(AppContext);
  const { authHeaders } = useContext(AuthContext);
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const icon = scheme.icon || CATEGORY_ICON[scheme.category?.toLowerCase()] || "📋";
  const categoryColor = CATEGORY_COLOR[scheme.category?.toLowerCase()] || "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
  const inCompare = compareList.includes(scheme.id);
  const compareDisabled = !inCompare && compareList.length >= 3;

  // Eligibility percentage — only shown if the backend provides it
  const eligibilityPct = typeof scheme.eligibility_score === "number"
    ? Math.round(scheme.eligibility_score * 100)
    : null;

  const handleSave = async () => {
    setIsSaved(true);
    setSaveError(null);
    try {
      await fetch(`${API_BASE_URL}/api/user/saved-schemes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ scheme_id: scheme.id }),
      });
    } catch {
      setIsSaved(false);
      setSaveError("Save failed. Try again.");
    }
  };

  const handleCompare = () => {
    onCompareToggle(scheme.id);
    if (!inCompare && compareList.length + 1 >= 2) {
      navigate("/compare", { state: { schemeIds: [...compareList, scheme.id] } });
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-2xl shrink-0">
            {icon}
          </div>

          {/* Title + badges */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-base font-bold text-gray-900 dark:text-white truncate">{scheme.name}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Government badge */}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 text-xs font-semibold border border-orange-100 dark:border-orange-800">
                🇮🇳 Govt. of India
              </span>
              {/* Category badge */}
              {scheme.category && (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${categoryColor}`}>
                  <Tag size={10} />
                  {scheme.category}
                </span>
              )}
              {/* Eligibility % — only if backend provides eligibility_score */}
              {eligibilityPct !== null && (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${
                  eligibilityPct >= 80
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                    : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                }`}>
                  <CheckCircle size={10} />
                  {eligibilityPct}% Match
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Personalized reason / description */}
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
          {scheme.personalized_reason || scheme.benefit_summary}
        </p>

        {/* Deadline — backend has no deadline field; show honest placeholder */}
        <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
          ⏳ Deadline: <span className="italic">Not specified</span>
        </p>

        {/* Save error */}
        {saveError && (
          <p className="mt-1 text-xs text-red-500">{saveError}</p>
        )}
      </div>

      {/* Action buttons */}
      <div className="px-5 pb-4 flex flex-wrap gap-2">
        {/* Save / Unsave */}
        {onUnsave ? (
          <button
            onClick={() => onUnsave(scheme.id)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label="Remove saved scheme"
          >
            <BookmarkCheck size={15} />
            Remove
          </button>
        ) : (
          <button
            onClick={handleSave}
            disabled={isSaved}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isSaved
                ? "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 cursor-default"
                : "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40"
            }`}
            aria-label={isSaved ? "Saved" : "Save scheme"}
          >
            {isSaved ? <BookmarkCheck size={15} /> : <BookmarkPlus size={15} />}
            {isSaved ? "Saved" : "Save"}
          </button>
        )}

        {/* Compare */}
        <button
          onClick={handleCompare}
          disabled={compareDisabled}
          aria-pressed={inCompare}
          title={compareDisabled ? "Maximum 3 schemes for comparison" : undefined}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            inCompare
              ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300"
              : compareDisabled
              ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          <GitCompare size={15} />
          {inCompare ? "In Compare" : "Compare"}
        </button>

        {/* Official link */}
        {scheme.official_url && (
          <a
            href={scheme.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Open official website"
          >
            <ExternalLink size={15} />
            Official Link
          </a>
        )}

        {/* Expand/collapse details */}
        <button
          onClick={() => setExpanded(v => !v)}
          aria-expanded={expanded}
          className="ml-auto flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {expanded ? "Less" : "Details"}
        </button>
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-700 pt-4 space-y-3">
              {/* Benefits */}
              {scheme.benefit_summary && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Benefits</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{scheme.benefit_summary}</p>
                </div>
              )}

              {/* Required Documents */}
              {scheme.required_documents?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Required Documents</p>
                  <ul className="space-y-1">
                    {scheme.required_documents.map((doc) => (
                      <li key={doc} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <FileText size={13} className="text-blue-400 shrink-0" />
                        {doc.replace(/_/g, " ")}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
