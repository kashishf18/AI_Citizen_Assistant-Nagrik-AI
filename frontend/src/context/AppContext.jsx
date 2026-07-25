import { createContext, useState, useCallback, useEffect } from "react";
import en from "../i18n/en.json";
import hi from "../i18n/hi.json";

const DICTIONARIES = { en, hi };

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [language, setLanguage] = useState("en"); // "en" | "hi"
  const [darkMode, setDarkMode] = useState(false);
  const [allSchemes, setAllSchemes] = useState([]);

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

  useEffect(() => {
    let cancelled = false;
    const fetchWithRetry = async (attempt = 0) => {
      try {
        const res = await fetch("/api/schemes");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled && data.schemes) setAllSchemes(data.schemes);
      } catch (err) {
        if (!cancelled && attempt < 5) {
          // Exponential backoff: 1s, 2s, 4s, 8s, 16s
          setTimeout(() => fetchWithRetry(attempt + 1), 1000 * Math.pow(2, attempt));
        }
      }
    };
    fetchWithRetry();
    return () => { cancelled = true; };
  }, []);

  return (
    <AppContext.Provider
      value={{ language, setLanguage, darkMode, setDarkMode, t, allSchemes }}
    >
      {children}
    </AppContext.Provider>
  );
}
