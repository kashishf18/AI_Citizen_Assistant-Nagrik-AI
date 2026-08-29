import { useContext, useEffect, useState, useRef } from "react";
import { AppContext } from "../context/AppContext";
import DocUploadTile from "../components/DocUploadTile";
import { Info, Loader2, CheckCircle, Search, History, TrendingUp, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const DOC_TYPE_LABELS = {
  aadhaar: "doc_type_aadhaar",
  income_certificate: "doc_type_income_certificate",
  land_record: "doc_type_land_record",
  ration_card: "doc_type_ration_card",
  caste_certificate: "doc_type_caste_certificate",
  pan_card: "doc_type_pan_card",
  disability_certificate: "doc_type_disability_certificate",
  birth_certificate: "doc_type_birth_certificate",
  bank_passbook: "doc_type_bank_passbook",
};

export default function DocumentChecker() {
  const { t } = useContext(AppContext);

  const [schemes, setSchemes] = useState({});
  const [requiredDocs, setRequiredDocs] = useState({});
  const [selectedScheme, setSelectedScheme] = useState("");
  const [uploadedDocTypes, setUploadedDocTypes] = useState([]);
  const [missingDocs, setMissingDocs] = useState([]);
  const [loadingSchemes, setLoadingSchemes] = useState(true);

  // Dropdown state
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("recentSchemes")) || [];
    } catch {
      return [];
    }
  });
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/documents/schemes`)
      .then((r) => r.json())
      .then((data) => {
        setSchemes(data.schemes || {});
        setRequiredDocs(data.required_docs || {});
        const firstScheme = Object.keys(data.schemes || {})[0] || "";
        setSelectedScheme(firstScheme);
        setMissingDocs(data.required_docs?.[firstScheme] || []);
        if (firstScheme) setSearchTerm(data.schemes[firstScheme]);
      })
      .catch(() => {
        // Fallback static data if backend is unreachable
        const fallback = {
          "pm-kisan": "PM-KISAN",
          "pm-fasal-bima": "PM Fasal Bima Yojana",
          "ayushman-bharat": "Ayushman Bharat (PM-JAY)",
          "janani-suraksha": "Janani Suraksha Yojana",
          "post-matric-scholarship": "Post-Matric Scholarship",
          "pre-matric-scholarship": "Pre-Matric Scholarship (SC/ST)",
          "pm-awas-gramin": "PM Awas Yojana – Gramin",
          "sukanya-samriddhi": "Sukanya Samriddhi Yojana",
          "pm-mudra": "PM MUDRA Yojana",
          "nhfdc-disability-loan": "NHFDC Disability Loan",
        };
        const fallbackDocs = {
          "pm-kisan": ["aadhaar", "land_record"],
          "pm-fasal-bima": ["aadhaar", "land_record", "bank_passbook"],
          "ayushman-bharat": ["aadhaar", "ration_card"],
          "janani-suraksha": ["aadhaar", "ration_card", "bank_passbook"],
          "post-matric-scholarship": ["aadhaar", "income_certificate", "caste_certificate"],
          "pre-matric-scholarship": ["aadhaar", "income_certificate", "caste_certificate"],
          "pm-awas-gramin": ["aadhaar", "ration_card", "bank_passbook"],
          "sukanya-samriddhi": ["aadhaar", "birth_certificate", "bank_passbook"],
          "pm-mudra": ["aadhaar", "pan_card", "bank_passbook"],
          "nhfdc-disability-loan": ["aadhaar", "disability_certificate", "income_certificate"],
        };
        setSchemes(fallback);
        setRequiredDocs(fallbackDocs);
        setSelectedScheme("pm-kisan");
        setMissingDocs(fallbackDocs["pm-kisan"]);
        setSearchTerm(fallback["pm-kisan"]);
      })
      .finally(() => setLoadingSchemes(false));
  }, []);

  const handleSchemeChange = (schemeId) => {
    setSelectedScheme(schemeId);
    setSearchTerm(schemes[schemeId] || "");
    setUploadedDocTypes([]);
    setMissingDocs(requiredDocs[schemeId] || []);
    setIsDropdownOpen(false);

    const newRecents = [schemeId, ...recentSearches.filter(id => id !== schemeId)].slice(0, 3);
    setRecentSearches(newRecents);
    localStorage.setItem("recentSchemes", JSON.stringify(newRecents));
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
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 h-full overflow-y-auto w-full flex flex-col space-y-8">
      {/* Disclaimer Banner */}
      <div className="flex items-start gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 text-blue-800 dark:text-blue-300 text-sm" role="alert">
        <Info className="shrink-0 mt-0.5" size={18} />
        <p>{t("document_checker_disclaimer")}</p>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          {t("document_checker_title")}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Upload and verify required documents for government schemes.
        </p>
      </div>

      {/* Scheme selector */}
      <section className="space-y-3 relative" ref={dropdownRef}>
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
          {t("select_scheme")}
        </p>
        
        {loadingSchemes ? (
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 py-4">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-sm">{t("processing")}</span>
          </div>
        ) : (
          <div className="relative">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                className="block w-full pl-10 pr-10 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                placeholder={t("search_scheme_placeholder") || "Search for a scheme..."}
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <ChevronDown size={18} className={`text-gray-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
              </div>
            </div>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-80 overflow-y-auto"
                >
                  {(() => {
                    const filtered = Object.entries(schemes).filter(([_id, label]) =>
                      label.toLowerCase().includes(searchTerm.toLowerCase())
                    );

                    if (filtered.length === 0) {
                      return (
                        <div className="p-4 text-sm text-center text-gray-500 dark:text-gray-400">
                          {t("no_schemes_found") || "No schemes found."}
                        </div>
                      );
                    }

                    if (searchTerm && searchTerm !== schemes[selectedScheme]) {
                      return (
                        <div className="py-2">
                          {filtered.map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => handleSchemeChange(id)}
                              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      );
                    }

                    // Empty search term -> show recents + popular
                    return (
                      <div className="py-2">
                        {recentSearches.length > 0 && (
                          <div className="mb-2">
                            <div className="px-4 py-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                              <History size={12} /> {t("recent_searches") || "Recent Searches"}
                            </div>
                            {recentSearches.map(id => schemes[id] ? (
                              <button
                                key={`recent-${id}`}
                                onClick={() => handleSchemeChange(id)}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                              >
                                {schemes[id]}
                              </button>
                            ) : null)}
                          </div>
                        )}
                        <div>
                          <div className="px-4 py-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                            <TrendingUp size={12} /> {t("popular_schemes") || "Popular Schemes"}
                          </div>
                          {Object.entries(schemes).map(([id, label]) => (
                            <button
                              key={`pop-${id}`}
                              onClick={() => handleSchemeChange(id)}
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Upload tiles */}
      {selectedScheme && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AnimatePresence>
            {requiredForScheme.map((docType) => (
              <motion.div
                key={docType}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                layout
              >
                <DocUploadTile
                  docType={docType}
                  label={t(DOC_TYPE_LABELS[docType] || docType)}
                  schemeId={selectedScheme}
                  uploadedDocTypes={uploadedDocTypes}
                  onUploaded={handleUploaded}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </section>
      )}

      {/* Missing documents summary */}
      {selectedScheme && (
        <section className="pt-4 border-t border-gray-100 dark:border-gray-800">
          <AnimatePresence mode="wait">
            {allComplete ? (
              <motion.div
                key="complete"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6 text-center space-y-2"
              >
                <CheckCircle size={32} className="mx-auto text-green-500 mb-2" />
                <p className="text-lg font-bold text-green-800 dark:text-green-300">
                  {t("all_documents_complete")}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400 max-w-md mx-auto">
                  {t("completeness_not_eligibility_reminder")}
                </p>
              </motion.div>
            ) : missingDocs.length > 0 ? (
              <motion.div
                key="missing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-900/30 rounded-xl p-5"
              >
                <p className="text-sm font-bold text-orange-800 dark:text-orange-300 mb-3 uppercase tracking-wide">
                  {t("missing_documents_label")}
                </p>
                <ul className="space-y-2">
                  {missingDocs.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-sm font-medium text-orange-700 dark:text-orange-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                      {t(DOC_TYPE_LABELS[d] || d)}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>
      )}
    </div>
  );
}
