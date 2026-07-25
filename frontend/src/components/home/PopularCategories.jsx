import { useNavigate } from "react-router-dom";
import { GraduationCap, Sprout, PersonStanding, Briefcase, HeartPulse, Home, Rocket, ShieldPlus } from "lucide-react";
import { motion } from "framer-motion";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const CATEGORIES = [
  { nameKey: "cat_education", defaultName: "Education", icon: GraduationCap, color: "text-blue-500", bg: "bg-blue-100 dark:bg-blue-900/30" },
  { nameKey: "cat_agriculture", defaultName: "Agriculture", icon: Sprout, color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/30" },
  { nameKey: "cat_women", defaultName: "Women", icon: PersonStanding, color: "text-pink-500", bg: "bg-pink-100 dark:bg-pink-900/30" },
  { nameKey: "cat_employment", defaultName: "Employment", icon: Briefcase, color: "text-orange-500", bg: "bg-orange-100 dark:bg-orange-900/30" },
  { nameKey: "cat_healthcare", defaultName: "Healthcare", icon: HeartPulse, color: "text-red-500", bg: "bg-red-100 dark:bg-red-900/30" },
  { nameKey: "cat_housing", defaultName: "Housing", icon: Home, color: "text-indigo-500", bg: "bg-indigo-100 dark:bg-indigo-900/30" },
  { nameKey: "cat_startup", defaultName: "Startup", icon: Rocket, color: "text-purple-500", bg: "bg-purple-100 dark:bg-purple-900/30" },
  { nameKey: "cat_senior_citizens", defaultName: "Senior Citizens", icon: ShieldPlus, color: "text-teal-500", bg: "bg-teal-100 dark:bg-teal-900/30" },
];

export default function PopularCategories() {
  const navigate = useNavigate();
  const { t } = useContext(AppContext);

  const handleCategoryClick = (category) => {
    navigate("/chat", { state: { query: `Tell me about schemes for ${category}` } });
  };

  return (
    <section className="w-full mb-12">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t("popular_categories") || "Popular Categories"}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {CATEGORIES.map((cat, index) => (
          <motion.button
            key={cat.nameKey}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleCategoryClick(t(cat.nameKey) || cat.defaultName)}
            className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <div className={`p-4 rounded-full ${cat.bg} ${cat.color} mb-3`}>
              <cat.icon size={28} />
            </div>
            <span className="font-medium text-gray-800 dark:text-gray-200">{t(cat.nameKey) || cat.defaultName}</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
