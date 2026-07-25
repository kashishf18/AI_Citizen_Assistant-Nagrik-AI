import { Link } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { useContext } from "react";

export default function Footer() {
  const { t } = useContext(AppContext);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-8 border-t border-gray-200 dark:border-gray-800 mt-12 bg-white dark:bg-gray-900 rounded-t-2xl px-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg text-gray-900 dark:text-white">
            {t("app_title") !== "app_title" ? t("app_title") : "Nagrik AI"}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            © {currentYear} All rights reserved.
          </span>
        </div>
        
        <div className="flex items-center gap-6 text-sm font-medium text-gray-600 dark:text-gray-400">
          <Link to="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About Us</Link>
          <Link to="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Privacy Policy</Link>
          <Link to="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
