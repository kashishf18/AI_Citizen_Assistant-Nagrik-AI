import { createContext, useState, useCallback, useEffect } from "react";
import en from "../i18n/en.json";
import hi from "../i18n/hi.json";

const DICTIONARIES = { en, hi };

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [language, setLanguage] = useState("en"); // "en" | "hi"
  const [highContrast, setHighContrast] = useState(false);

  const t = useCallback(
    (key) => DICTIONARIES[language][key] || DICTIONARIES.en[key] || key,
    [language]
  );

  useEffect(() => {
    if (highContrast) {
      document.body.setAttribute("data-theme", "high-contrast");
    } else {
      document.body.removeAttribute("data-theme");
    }
  }, [highContrast]);

  return (
    <AppContext.Provider
      value={{ language, setLanguage, highContrast, setHighContrast, t }}
    >
      {children}
    </AppContext.Provider>
  );
}
