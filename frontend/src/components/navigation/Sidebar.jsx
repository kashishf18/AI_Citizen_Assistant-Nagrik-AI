import { NavLink } from "react-router-dom";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { 
  Home, MessageSquare, FileText, FileCheck, 
  Mic, GitCompare, LayoutDashboard, Settings, 
  ShieldCheck, Bookmark, User, X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { path: "/", labelKey: "home", defaultLabel: "Home", icon: Home },
  { path: "/chat", labelKey: "ai_assistant", defaultLabel: "AI Assistant", icon: MessageSquare },
  { path: "/eligibility", labelKey: "eligibility", defaultLabel: "Eligibility", icon: FileCheck },
  { path: "/documents", labelKey: "documents", defaultLabel: "Documents", icon: FileText },
  { path: "/voice", labelKey: "voice", defaultLabel: "Voice", icon: Mic },
  { path: "/dashboard", labelKey: "my_account", defaultLabel: "My Account", icon: User },
  { path: "/admin", labelKey: "admin", defaultLabel: "Admin", icon: ShieldCheck },
];

export default function Sidebar({ isOpen, onClose }) {
  const { t } = useContext(AppContext);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 w-64 shadow-xl md:shadow-none">
      <div className="p-4 flex items-center justify-between md:hidden">
        <span className="font-bold text-lg">{t("app_title") !== "app_title" ? t("app_title") : "Nagrik AI"}</span>
        <button 
          onClick={onClose}
          aria-label="Close menu"
          aria-expanded={isOpen}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <X size={24} />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={() => {
                  if(window.innerWidth < 768) {
                    onClose();
                  }
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isActive && item.path !== "#"
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200 font-medium"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`
                }
                aria-current={({ isActive }) => (isActive && item.path !== "#" ? "page" : undefined)}
              >
                <item.icon size={20} />
                <span>{t(item.labelKey) !== item.labelKey ? t(item.labelKey) : item.defaultLabel}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="fixed inset-y-0 left-0 z-50 md:hidden"
          >
            {sidebarContent}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 flex-shrink-0 h-full">
        {sidebarContent}
      </div>
    </>
  );
}
