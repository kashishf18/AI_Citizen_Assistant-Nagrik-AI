import { useContext } from "react";
import { AppContext } from "../context/AppContext";

export default function LanguageToggle() {
  const { language, setLanguage } = useContext(AppContext);

  return (
    <button
      className="flex items-center justify-center w-10 h-10 rounded-full text-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
      onClick={() => setLanguage(language === "en" ? "hi" : "en")}
      aria-label="Toggle language"
      title="Toggle language"
    >
      {language === "en" ? "अ" : "A"}
    </button>
  );
}
