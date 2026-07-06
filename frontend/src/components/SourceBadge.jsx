import { useState } from "react";

// source: { document, page, confidence }  confidence is already normalized 0-1
export default function SourceBadge({ source }) {
  const [expanded, setExpanded] = useState(false);
  const pct = Math.round(source.confidence * 100);

  return (
    <button
      className="source-badge"
      onClick={() => setExpanded((e) => !e)}
      aria-expanded={expanded}
    >
      📄 {expanded
        ? `${source.document} — p.${source.page} (${pct}%)`
        : `Source ${pct}%`}
    </button>
  );
}
