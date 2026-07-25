import { useState, useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { motion } from "framer-motion";

export default function Hero() {
  const { t } = useContext(AppContext);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate("/chat", { state: { query } });
    }
  };

  return (
    <section className="relative w-full py-20 lg:py-32 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-900 dark:to-blue-900 overflow-hidden rounded-2xl mb-12">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/40 via-transparent to-transparent dark:from-white/5 pointer-events-none"></div>
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4"
        >
          Nagrik <span className="text-blue-600 dark:text-blue-400">AI</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-2 font-medium"
        >
          {t("hero_subtitle") || "AI Powered Government Scheme Discovery Platform"}
        </motion.p>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-base md:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mb-8"
        >
          {t("hero_description") || "Search, compare, verify eligibility and discover government schemes using AI."}
        </motion.p>

        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onSubmit={handleSearch} 
          className="w-full max-w-2xl relative mb-8"
        >
          <div className="relative flex items-center">
            <Search className="absolute left-4 text-gray-400" size={24} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("hero_search_placeholder") || "e.g. Schemes for farmers in UP"}
              className="w-full h-14 pl-12 pr-4 rounded-full border-2 border-transparent focus:border-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-md outline-none transition-all text-lg"
            />
            <button 
              type="submit" 
              className="absolute right-2 h-10 px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors hidden sm:block"
            >
              {t("search") || "Search"}
            </button>
          </div>
        </motion.form>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center w-full"
        >
          <button
            onClick={() => navigate("/chat")}
            className="h-14 px-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xl transition-all shadow-lg shadow-blue-500/30 hover:scale-105 flex items-center gap-2"
          >
            <span>🎤</span> {t("start_chat") || "Start Chat"}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
