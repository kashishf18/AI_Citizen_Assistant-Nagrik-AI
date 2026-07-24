import { useState, useEffect, useContext } from "react";
import { X, Save, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AppContext } from "../../context/AppContext";

const PROFILE_KEY = "nagrik_ai_user_profile";

const STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa",
  "Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala",
  "Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland",
  "Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura",
  "Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu & Kashmir",
  "Ladakh","Puducherry","Chandigarh","Andaman & Nicobar","Lakshadweep",
];

const FIELD_DEFS = [
  { id: "state", labelKey: "field_state", type: "select", options: ["", ...STATES] },
  { id: "education", labelKey: "field_education", type: "select",
    options: ["", "No formal education", "Primary", "Secondary", "Higher Secondary", "Diploma", "Graduate", "Post Graduate", "Doctorate"] },
  { id: "annual_income", labelKey: "field_income", type: "number", placeholder: "e.g. 200000" },
  { id: "occupation", labelKey: "field_occupation", type: "select",
    options: ["", "Student", "Farmer", "Salaried", "Self-employed", "Business owner", "Unemployed", "Homemaker", "Retired", "Other"] },
  { id: "gender", labelKey: "field_gender", type: "select",
    options: ["", "Male", "Female", "Transgender", "Prefer not to say"] },
  { id: "age", labelKey: "field_age", type: "number", placeholder: "e.g. 28" },
  { id: "category", labelKey: "field_category", type: "select",
    options: ["", "General", "OBC", "SC", "ST", "EWS"] },
  { id: "disability", labelKey: "field_disability", type: "select",
    options: ["", "No", "Yes – locomotor", "Yes – visual", "Yes – hearing", "Yes – cognitive", "Yes – other"] },
];

const DEFAULT_PROFILE = FIELD_DEFS.reduce((acc, f) => ({ ...acc, [f.id]: "" }), {});

/**
 * ProfileDrawer — slide-in panel for editing the user's eligibility profile.
 *
 * Data is persisted to localStorage under the key "nagrik_ai_user_profile".
 * TODO (future): sync with backend /api/user/profile once that endpoint exists.
 *
 * Props:
 *   isOpen:  boolean
 *   onClose: () => void
 */
export default function ProfileTab() {
  const { t } = useContext(AppContext);
  const [form, setForm] = useState(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(PROFILE_KEY);
      if (stored) setForm({ ...DEFAULT_PROFILE, ...JSON.parse(stored) });
    } catch {
      // Ignore parse errors; start with defaults
    }
  }, []);

  const handleChange = (id, value) => {
    setForm(prev => ({ ...prev, [id]: value }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(PROFILE_KEY, JSON.stringify(form));
    setSaved(true);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <User size={20} className="text-blue-500" />
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t("eligibility_profile") || "Eligibility Profile"}</h2>
      </div>

      <p className="mb-6 text-xs text-gray-500 dark:text-gray-400 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 p-3 rounded-lg">
        {t("profile_saved_locally") || "💾 Profile is saved locally in your browser."}
      </p>

      <form onSubmit={handleSave} className="space-y-5 max-w-xl" noValidate>
        {FIELD_DEFS.map((field) => (
          <div key={field.id} className="flex flex-col gap-1.5">
            <label
              htmlFor={`profile-${field.id}`}
              className="text-sm font-semibold text-gray-700 dark:text-gray-300"
            >
              {(field.labelKey ? t(field.labelKey) : field.label) || field.id}
            </label>

            {field.type === "select" ? (
              <select
                id={`profile-${field.id}`}
                value={form[field.id]}
                onChange={(e) => handleChange(field.id, e.target.value)}
                className="h-10 px-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {field.options.map((opt) => (
                  <option key={opt} value={opt}>{opt || (t("select_placeholder") || "— Select —")}</option>
                ))}
              </select>
            ) : (
              <input
                id={`profile-${field.id}`}
                type={field.type}
                value={form[field.id]}
                onChange={(e) => handleChange(field.id, e.target.value)}
                placeholder={field.placeholder}
                min={field.id === "age" ? 1 : field.id === "annual_income" ? 0 : undefined}
                max={field.id === "age" ? 120 : undefined}
                className="h-10 px-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>
        ))}

        <button
          type="submit"
          className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 mt-4"
        >
          <Save size={16} />
          {t("save_profile") || "Save Profile"}
        </button>

        {saved && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-sm text-green-600 dark:text-green-400 font-medium"
          >
            {t("profile_saved_confirm") || "✓ Profile saved locally"}
          </motion.p>
        )}
      </form>
    </div>
  );
}
