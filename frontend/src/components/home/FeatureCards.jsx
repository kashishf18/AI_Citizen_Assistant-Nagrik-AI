import { Mic, FileCheck, ClipboardList, GitCompare, Globe, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const FEATURES = [
  { titleKey: "feature_voice_title", defaultTitle: "Voice Assistant", descKey: "feature_voice_desc", defaultDesc: "Speak naturally in your preferred language to find answers.", icon: Mic },
  { titleKey: "feature_doc_title", defaultTitle: "Document Verification", descKey: "feature_doc_desc", defaultDesc: "Upload docs to automatically check what you qualify for.", icon: FileCheck },
  { titleKey: "feature_elig_title", defaultTitle: "Eligibility Checker", descKey: "feature_elig_desc", defaultDesc: "Answer a few simple questions to get personalized recommendations.", icon: ClipboardList },
  { titleKey: "feature_comp_title", defaultTitle: "Scheme Comparison", descKey: "feature_comp_desc", defaultDesc: "Compare multiple schemes side-by-side to find the best fit.", icon: GitCompare },
  { titleKey: "feature_lang_title", defaultTitle: "Multilingual AI", descKey: "feature_lang_desc", defaultDesc: "Full support for English and Hindi with more languages coming.", icon: Globe },
  { titleKey: "feature_dash_title", defaultTitle: "Analytics Dashboard", descKey: "feature_dash_desc", defaultDesc: "Track your saved schemes, application history, and document checklist.", icon: BarChart3 },
];

export default function FeatureCards() {
  const { t } = useContext(AppContext);
  return (
    <section className="w-full mb-12">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t("platform_features") || "Platform Features"}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((feature) => (
          <motion.div
            key={feature.title}
            whileHover={{ y: -5 }}
            className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-shadow hover:shadow-md"
          >
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4">
              <feature.icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t(feature.titleKey) || feature.defaultTitle}</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{t(feature.descKey) || feature.defaultDesc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
