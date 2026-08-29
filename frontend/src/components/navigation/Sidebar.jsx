import { NavLink, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState, useCallback } from "react";
import { AppContext } from "../../context/AppContext";
import { AuthContext } from "../../context/AuthContext";
import {
  Home, MessageSquare, FileText, FileCheck,
  Mic, ShieldCheck, User, X, History, Plus, Clock, Trash,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { path: "/", labelKey: "home", defaultLabel: "Home", icon: Home, exact: true },
  { path: "/chat", labelKey: "ai_assistant", defaultLabel: "AI Assistant", icon: MessageSquare },
  { path: "/eligibility", labelKey: "eligibility", defaultLabel: "Eligibility", icon: FileCheck },
  { path: "/documents", labelKey: "documents", defaultLabel: "Documents", icon: FileText },
  { path: "/voice", labelKey: "voice", defaultLabel: "Voice", icon: Mic },
  { path: "/dashboard", labelKey: "my_account", defaultLabel: "My Account", icon: User },
  { path: "/admin", labelKey: "admin", defaultLabel: "Admin", icon: ShieldCheck },
];

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function timeAgo(dateStr) {
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString();
}

function getFirstUserMessage(session) {
  const msg = session.messages?.find((m) => m.role === "user");
  return msg?.content || "New conversation";
}

export default function Sidebar({ isOpen, onClose }) {
  const { t } = useContext(AppContext);
  const { authHeaders, session, guestId } = useContext(AuthContext);
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!session && !guestId) return;
    setHistoryLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/history`, { headers: authHeaders });
      if (res.ok) {
        const data = await res.json();
        setHistory((data.history || []).slice(0, 15)); // show last 15
      }
    } catch {
      // silent — history is non-critical
    } finally {
      setHistoryLoading(false);
    }
  }, [authHeaders, session, guestId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleSessionClick = (sessionId) => {
    navigate("/chat", { state: { loadSessionId: sessionId } });
    if (window.innerWidth < 768) onClose();
  };

  const handleNewChat = () => {
    navigate("/chat", { state: { newChat: true } });
    if (window.innerWidth < 768) onClose();
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm("Are you sure you want to delete this chat session?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/session/${sessionId}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (res.ok) {
        setHistory((prev) => prev.filter((s) => s.session_id !== sessionId));
        handleNewChat();
      }
    } catch (err) {
      console.error("Failed to delete session", err);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 w-48 shadow-xl md:shadow-none">
      {/* Mobile close button */}
      <div className="p-4 flex items-center justify-between md:hidden">
        <span className="font-bold text-lg">{t("app_title") !== "app_title" ? t("app_title") : "Nagrik AI"}</span>
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <X size={24} />
        </button>
      </div>

      {/* Nav items */}
      <nav className="py-4 px-2">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.exact}
                onClick={() => { if (window.innerWidth < 768) onClose(); }}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200 font-semibold"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`
                }
              >
                <item.icon size={17} className="shrink-0" />
                <span>{t(item.labelKey) !== item.labelKey ? t(item.labelKey) : item.defaultLabel}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Divider */}
      <div className="mx-3 border-t border-gray-200 dark:border-gray-800" />

      {/* Chat History Section */}
      <div className="flex-1 overflow-y-auto py-3 px-2 min-h-0">
        <div className="flex items-center justify-between px-1 mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
            <History size={11} />
            Recent Chats
          </div>
          <button
            onClick={handleNewChat}
            title="New Chat"
            className="p-1 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>

        {historyLoading ? (
          <div className="flex justify-center py-4">
            <span className="w-4 h-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="px-2 py-3 text-center text-xs text-gray-400 dark:text-gray-600">
            No chats yet.<br />Start a conversation!
          </div>
        ) : (
          <ul className="space-y-0.5">
            {history.map((session) => (
              <li key={session.session_id} className="relative group/session flex items-center justify-between rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1.5 transition-colors">
                <button
                  onClick={() => handleSessionClick(session.session_id)}
                  className="flex-1 text-left min-w-0 pr-2"
                >
                  <p className="text-xs text-gray-700 dark:text-gray-300 truncate leading-snug group-hover/session:text-blue-600 dark:group-hover/session:text-blue-400">
                    {getFirstUserMessage(session)}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5 text-[10px] text-gray-400">
                    <Clock size={9} />
                    {timeAgo(session.created_at)}
                  </div>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSession(session.session_id);
                  }}
                  title="Delete Chat"
                  className="p-1 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 opacity-0 group-hover/session:opacity-100 focus:opacity-100 transition-opacity"
                >
                  <Trash size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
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

      {/* Desktop Sidebar — always visible */}
      <div className="hidden md:block w-48 flex-shrink-0 h-full">
        {sidebarContent}
      </div>
    </>
  );
}

