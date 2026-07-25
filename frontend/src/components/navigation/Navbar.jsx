import { Menu, User } from "lucide-react";
import LanguageToggle from "../LanguageToggle";
import ContrastToggle from "../ContrastToggle";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { AuthContext } from "../../context/AuthContext";
import NotificationCenter from "./NotificationCenter";

export default function Navbar({ onMenuClick, isMenuOpen }) {
  const { t } = useContext(AppContext);
  const { session } = useContext(AuthContext);

  // Derive avatar text from session user
  const getAvatarLetter = () => {
    if (session?.user?.user_metadata?.full_name) {
      return session.user.user_metadata.full_name.charAt(0).toUpperCase();
    }
    if (session?.user?.email) {
      return session.user.email.charAt(0).toUpperCase();
    }
    return null;
  };

  const avatarLetter = getAvatarLetter();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between bg-white dark:bg-gray-900 px-4 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
          className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <Menu size={24} />
        </button>
        <Link 
          to="/" 
          className="font-bold text-xl text-gray-900 dark:text-white hidden md:block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md px-2"
          aria-label="Home"
        >
          {t("app_title") !== "app_title" ? t("app_title") : "Nagrik AI"}
        </Link>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <ContrastToggle />
        <LanguageToggle />
        
        <NotificationCenter />

        <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm ml-2 overflow-hidden border border-blue-200">
          {avatarLetter ? (
            <span>{avatarLetter}</span>
          ) : (
            <User size={16} />
          )}
        </div>
      </div>
    </header>
  );
}
