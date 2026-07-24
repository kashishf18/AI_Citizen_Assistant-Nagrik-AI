import { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const SCHEMES = [
  {
    id: "pm-kisan",
    name: "PM-KISAN",
    icon: "🌾",
    category: "Agriculture",
    benefit: "₹6,000/year income support",
    color: "bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/50",
    badgeColor: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    query: "PM-KISAN eligibility benefits documents",
  },
  {
    id: "ayushman-bharat",
    name: "Ayushman Bharat",
    icon: "🏥",
    category: "Health",
    benefit: "₹5 lakh/year health cover",
    color: "bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/50",
    badgeColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    query: "Ayushman Bharat eligibility how to enroll",
  },
  {
    id: "post-matric-scholarship",
    name: "Post-Matric Scholarship",
    icon: "🎓",
    category: "Education",
    benefit: "Tuition + maintenance allowance",
    color: "bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-900/50",
    badgeColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    query: "Post Matric Scholarship SC ST OBC eligibility",
  },
];

export default function RecentSchemes() {
  const { t } = useContext(AppContext);
  const navigate = useNavigate();

  const handleSchemeClick = (query) => {
    navigate("/chat", { state: { query } });
  };

  return (
    <section className="w-full mb-12">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {t("popular_schemes") || "Popular Schemes"}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {SCHEMES.map((scheme) => (
          <button
            key={scheme.id}
            onClick={() => handleSchemeClick(scheme.query)}
            className={`text-left p-5 rounded-2xl border ${scheme.color} hover:shadow-md transition-all group`}
          >
            <div className="text-3xl mb-3">{scheme.icon}</div>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${scheme.badgeColor} mb-2 inline-block`}>
              {scheme.category}
            </span>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm mt-1 mb-1">{scheme.name}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">{scheme.benefit}</p>
            <div className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 mt-3 group-hover:gap-2 transition-all">
              {t("learn_more") || "Ask AI"} <ArrowRight size={12} />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
