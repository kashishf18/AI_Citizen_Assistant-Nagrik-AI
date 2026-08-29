import { useMemo, useContext, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { AuthContext } from "../../context/AuthContext";
import {
  Info,
  CheckCircle2,
  Gift,
  FileText,
  ListOrdered,
  Link2,
  Activity,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// ─── Section icon + colour map ────────────────────────────────────────────────
const SECTION_META = {
  overview: { icon: BookOpen, accent: "blue", labelKey: "section_overview" },
  eligibility: { icon: CheckCircle2, accent: "emerald", labelKey: "section_eligibility" },
  benefits: { icon: Gift, accent: "violet", labelKey: "section_benefits" },
  "required documents": { icon: FileText, accent: "amber", labelKey: "section_required_documents" },
  "how to apply": { icon: ListOrdered, accent: "sky", labelKey: "section_how_to_apply" },
  "official links": { icon: Link2, accent: "indigo", labelKey: "section_official_links" },
  "scheme status": { icon: Activity, accent: "rose", labelKey: "section_scheme_status" },
};

const ACCENT_STYLES = {
  blue: { header: "text-blue-700 dark:text-blue-300", icon: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20", border: "border-blue-200 dark:border-blue-800", bullet: "bg-blue-400", badge: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300", num: "bg-blue-600 text-white" },
  emerald: { header: "text-emerald-700 dark:text-emerald-300", icon: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20", border: "border-emerald-200 dark:border-emerald-800", bullet: "bg-emerald-400", badge: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300", num: "bg-emerald-600 text-white" },
  violet: { header: "text-violet-700 dark:text-violet-300", icon: "text-violet-500", bg: "bg-violet-50 dark:bg-violet-900/20", border: "border-violet-200 dark:border-violet-800", bullet: "bg-violet-400", badge: "bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300", num: "bg-violet-600 text-white" },
  amber: { header: "text-amber-700 dark:text-amber-300", icon: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20", border: "border-amber-200 dark:border-amber-800", bullet: "bg-amber-400", badge: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300", num: "bg-amber-600 text-white" },
  sky: { header: "text-sky-700 dark:text-sky-300", icon: "text-sky-500", bg: "bg-sky-50 dark:bg-sky-900/20", border: "border-sky-200 dark:border-sky-800", bullet: "bg-sky-400", badge: "bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300", num: "bg-sky-600 text-white" },
  indigo: { header: "text-indigo-700 dark:text-indigo-300", icon: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-900/20", border: "border-indigo-200 dark:border-indigo-800", bullet: "bg-indigo-400", badge: "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300", num: "bg-indigo-600 text-white" },
  rose: { header: "text-rose-700 dark:text-rose-300", icon: "text-rose-500", bg: "bg-rose-50 dark:bg-rose-900/20", border: "border-rose-200 dark:border-rose-800", bullet: "bg-rose-400", badge: "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300", num: "bg-rose-600 text-white" },
  gray: { header: "text-gray-700 dark:text-gray-300", icon: "text-gray-500", bg: "bg-gray-50 dark:bg-gray-800/60", border: "border-gray-200 dark:border-gray-700", bullet: "bg-gray-400", badge: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300", num: "bg-gray-600 text-white" },
};

// Scheme accent colours cycling through for multi-scheme view
const SCHEME_ACCENTS = ["blue", "emerald", "violet", "amber", "sky", "indigo", "rose"];

// ─── Inline Markdown renderer ─────────────────────────────────────────────────
function renderInline(text) {
  const parts = [];
  const regex =
    /(\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^)]+)\)|(https?:\/\/\S+))/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[2]) {
      parts.push(<strong key={match.index} className="font-semibold text-gray-900 dark:text-gray-100">{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<em key={match.index} className="italic text-gray-600 dark:text-gray-300">{match[3]}</em>);
    } else if (match[4] && match[5]) {
      parts.push(<a key={match.index} href={match[5]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-blue-600 dark:text-blue-400 underline underline-offset-2 hover:text-blue-800 transition-colors">{match[4]}<ExternalIcon /></a>);
    } else if (match[6]) {
      parts.push(<a key={match.index} href={match[6]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-blue-600 dark:text-blue-400 underline underline-offset-2 hover:text-blue-800 transition-colors break-all">{match[6]}<ExternalIcon /></a>);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts.length > 0 ? parts : text;
}

function ExternalIcon() {
  return (
    <svg className="inline w-3 h-3 ml-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

// ─── Markdown parser: returns { intro, schemes[] } ───────────────────────────
// Each scheme: { name, tagline, sections: [{ key, title, lines }] }
// Handles BOTH single-scheme and multi-scheme (4-5+ schemes) LLM output.
function parseMarkdown(text) {
  const lines = text.split("\n");
  const schemes = [];
  let intro = [];         // lines before first ## heading
  let currentScheme = null;
  let currentSection = null;
  let pastIntro = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    // Horizontal rule separators between schemes — ignore
    if (/^-{3,}$/.test(trimmed)) continue;

    if (trimmed.startsWith("## ")) {
      pastIntro = true;
      const title = trimmed.slice(3).trim();
      const clean = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, "").trim();
      const normalizedTitle = clean(title);

      const SECTION_KEYS = {
        overview: "overview",
        eligibility: "eligibility",
        benefits: "benefits",
        requireddocuments: "required documents",
        howtoapply: "how to apply",
        officiallinks: "official links",
        schemestatus: "scheme status"
      };

      const matchedKey = Object.keys(SECTION_KEYS).find(
        (k) => normalizedTitle === k || normalizedTitle.startsWith(k)
      );

      if (!matchedKey) {
        // This is a scheme-level heading
        currentScheme = { name: title, tagline: null, sections: [] };
        schemes.push(currentScheme);
        currentSection = null;
      } else {
        // This is a sub-section heading inside a scheme
        if (!currentScheme) {
          // Orphan section — create implicit scheme
          currentScheme = { name: "Overview", tagline: null, sections: [] };
          schemes.push(currentScheme);
        }
        currentSection = { key: SECTION_KEYS[matchedKey], title, lines: [] };
        currentScheme.sections.push(currentSection);
      }
      continue;
    }

    if (!trimmed) continue;

    // Tagline: italic line immediately after scheme name (before first sub-section)
    if (
      currentScheme &&
      currentScheme.sections.length === 0 &&
      currentSection === null &&
      (trimmed.startsWith("*") || trimmed.startsWith("_"))
    ) {
      currentScheme.tagline = trimmed.replace(/^\*+|\*+$/g, "").replace(/^_+|_+$/g, "");
      continue;
    }

    if (currentSection) {
      currentSection.lines.push(trimmed);
    } else if (!pastIntro) {
      intro.push(trimmed);
    } else if (currentScheme && currentScheme.sections.length === 0) {
      // Text between scheme name and first section — treat as tagline/overview text
      if (!currentScheme.tagline) {
        currentScheme.tagline = trimmed;
      }
    }
  }

  return { intro: intro.join(" "), schemes };
}

// ─── Section content renderer ─────────────────────────────────────────────────
function SectionContent({ lines, accent }) {
  const styles = ACCENT_STYLES[accent] ?? ACCENT_STYLES.gray;
  const items = lines.map((line) => {
    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    const numMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (bulletMatch) return { type: "bullet", text: bulletMatch[1] };
    if (numMatch) return { type: "num", num: numMatch[1], text: numMatch[2] };
    return { type: "text", text: line };
  });

  return (
    <div className="space-y-2">
      {items.map((item, idx) => {
        if (item.type === "bullet") return (
          <div key={idx} className="flex items-start gap-2.5">
            <span className={`mt-[7px] w-1.5 h-1.5 rounded-full shrink-0 ${styles.bullet}`} />
            <span className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{renderInline(item.text)}</span>
          </div>
        );
        if (item.type === "num") return (
          <div key={idx} className="flex items-start gap-2.5">
            <span className={`mt-0.5 w-5 h-5 rounded-full text-[11px] font-bold shrink-0 flex items-center justify-center ${styles.num}`}>{item.num}</span>
            <span className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{renderInline(item.text)}</span>
          </div>
        );
        return <p key={idx} className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{renderInline(item.text)}</p>;
      })}
    </div>
  );
}

// ─── Single Section Block ─────────────────────────────────────────────────────
function SectionBlock({ section }) {
  const { t } = useContext(AppContext);
  const meta = SECTION_META[section.key] ?? { icon: Info, accent: "gray", label: section.title };
  const styles = ACCENT_STYLES[meta.accent] ?? ACCENT_STYLES.gray;
  const Icon = meta.icon;

  return (
    <div className={`rounded-xl border ${styles.bg} ${styles.border} p-4`}>
      <div className="flex items-center gap-2 mb-3">
        <div className={`p-1.5 rounded-lg ${styles.badge}`}>
          <Icon size={13} className={styles.icon} />
        </div>
        <h3 className={`text-[11px] font-bold uppercase tracking-widest ${styles.header}`}>
          {(meta.labelKey ? t(meta.labelKey) : meta.label) || section.title}
        </h3>
      </div>
      <SectionContent lines={section.lines} accent={meta.accent} />
    </div>
  );
}

// ─── Single Scheme Card (collapsible after 1st) ───────────────────────────────
function SchemeCard({ scheme, index, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const { allSchemes } = useContext(AppContext);
  const auth = useContext(AuthContext);
  
  const accentKey = SCHEME_ACCENTS[index % SCHEME_ACCENTS.length];
  const accentStyles = ACCENT_STYLES[accentKey];

  // Fuzzy-match scheme by name, with dynamic slug fallback so Save always works
  const matchedScheme = useMemo(() => {
    if (!scheme.name) return null;
    const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const clean = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, "").trim();
    const cleanName = clean(scheme.name);

    if (allSchemes) {
      // 1. Exact normalized match
      let found = allSchemes.find((s) => clean(s.name) === cleanName);
      // 2. Substring match
      if (!found) found = allSchemes.find(
        (s) => clean(s.name).includes(cleanName) || cleanName.includes(clean(s.name))
      );
      if (found) return found;
    }
    // 3. Fallback: generate a slug-based object — backend will reconstruct it
    return { id: slugify(scheme.name), name: scheme.name };
  }, [allSchemes, scheme.name]);

  const handleSave = async (e) => {
    e.stopPropagation();
    if (!matchedScheme || !auth) return;
    
    setIsSaving(true);
    try {
      const headers = { "Content-Type": "application/json" };
      if (auth.token) headers["Authorization"] = `Bearer ${auth.token}`;
      if (auth.guestId) headers["X-Guest-Id"] = auth.guestId;

      const res = await fetch("/api/user/saved-schemes", {
        method: "POST",
        headers,
        body: JSON.stringify({ scheme_id: matchedScheme.id }),
      });
      if (res.ok) setSaved(true);
    } catch (err) {
      console.error("Failed to save scheme", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={`rounded-2xl border-2 ${accentStyles.border} overflow-hidden`}>
      {/* Scheme header — always visible */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-3 px-5 py-3.5 ${accentStyles.bg} text-left`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${accentStyles.num}`}>
            {index + 1}
          </span>
          <div className="min-w-0">
            <h2 className={`text-sm font-bold truncate ${accentStyles.header}`}>{scheme.name}</h2>
            {scheme.tagline && (
              <p className="text-xs text-gray-500 dark:text-gray-400 italic truncate mt-0.5">{scheme.tagline}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
              onClick={handleSave}
              disabled={isSaving || saved}
              className={`px-3 py-1 text-xs font-semibold rounded-full border ${saved ? 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'} transition-colors`}
            >
              {saved ? "Saved ✓" : isSaving ? "Saving..." : "Save"}
            </button>
          {open ? <ChevronUp size={16} className="shrink-0 text-gray-500" /> : <ChevronDown size={16} className="shrink-0 text-gray-500" />}
        </div>
      </button>

      {/* Scheme sections */}
      {open && (
        <div className="p-4 space-y-2.5 bg-white dark:bg-gray-900/40">
          {scheme.sections.length > 0
            ? scheme.sections.map((section, idx) => <SectionBlock key={idx} section={section} />)
            : scheme.tagline && (
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{scheme.tagline}</p>
              )
          }
        </div>
      )}
    </div>
  );
}

// ─── Fallback for unstructured text ──────────────────────────────────────────
function PlainTextRenderer({ text }) {
  return (
    <div className="space-y-2">
      {text.split("\n").filter((l) => l.trim()).map((line, i) => (
        <p key={i} className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {renderInline(line.trim())}
        </p>
      ))}
    </div>
  );
}

// ─── Main exported component ──────────────────────────────────────────────────
export default function SchemeResponseRenderer({ answer }) {
  const parsed = useMemo(() => parseMarkdown(answer ?? ""), [answer]);

  if (!parsed.schemes || parsed.schemes.length === 0) {
    return <PlainTextRenderer text={answer} />;
  }

  return (
    <div className="space-y-3">
      {/* Intro paragraph */}
      {parsed.intro && (
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed pb-1">
          {renderInline(parsed.intro)}
        </p>
      )}

      {/* Multi-scheme count badge */}
      {parsed.schemes.length > 1 && (
        <div className="flex items-center gap-2 pb-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
            📋 {parsed.schemes.length} Schemes Found
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">Click a scheme to expand</span>
        </div>
      )}

      {/* Scheme cards */}
      <div className="space-y-3">
        {parsed.schemes.map((scheme, idx) => (
          <SchemeCard
            key={idx}
            scheme={scheme}
            index={idx}
            defaultOpen={parsed.schemes.length === 1 || idx === 0}
          />
        ))}
      </div>
    </div>
  );
}
