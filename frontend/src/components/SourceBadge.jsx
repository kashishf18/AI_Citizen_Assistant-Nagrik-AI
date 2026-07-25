import { useState } from "react";
import { FileText } from "lucide-react";

// source: { document, page, confidence }  confidence is already normalized 0-1
export default function SourceBadge({ source }) {
  const [expanded, setExpanded] = useState(false);
  const pct = Math.round(source.confidence * 100);

  return (
    <button
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 border ${
        expanded 
          ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800" 
          : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700 dark:hover:bg-gray-700"
      }`}
      onClick={() => setExpanded((e) => !e)}
      aria-expanded={expanded}
    >
      <FileText size={14} />
      {expanded
        ? `${source.document} — p.${source.page} (${pct}%)`
        : `Source ${pct}%`}
    </button>
  );
}
