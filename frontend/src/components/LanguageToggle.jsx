import { useContext } from "react";
import { AppContext } from "../context/AppContext";

export default function LanguageToggle() {
  const { language, setLanguage } = useContext(AppContext);

  return (
    <button
      className="toggle-btn"
      onClick={() => setLanguage(language === "en" ? "hi" : "en")}
      aria-label="Toggle language"
      title="Toggle language"
    >
      {language === "en" ? "🇬🇧" : "🇮🇳"}
    </button>
  );
}
