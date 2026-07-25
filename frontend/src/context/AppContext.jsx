import { createContext, useState, useCallback, useEffect } from "react";
import en from "../i18n/en.json";
import hi from "../i18n/hi.json";

const DICTIONARIES = { en, hi };

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [language, setLanguage] = useState("en"); // "en" | "hi"
  const [darkMode, setDarkMode] = useState(false);

  const t = useCallback(
    (key) => DICTIONARIES[language][key] || DICTIONARIES.en[key] || key,
    [language]
  );

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <AppContext.Provider
      value={{ language, setLanguage, darkMode, setDarkMode, t }}
    >
      {children}
    </AppContext.Provider>
  );
}
