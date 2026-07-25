import { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { Sun, Moon } from "lucide-react";

export default function ContrastToggle() {
  const { darkMode, setDarkMode } = useContext(AppContext);

  return (
    <button
      className="flex items-center justify-center w-10 h-10 rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
      onClick={() => setDarkMode((prev) => !prev)}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
    >
      {darkMode ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
