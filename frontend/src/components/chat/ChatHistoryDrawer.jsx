import { useState, useEffect, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AuthContext } from "../../context/AuthContext";
import { AppContext } from "../../context/AppContext";
import { MessageSquare, X, History, Clock } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function ChatHistoryDrawer({ isOpen, onClose, onSelectSession }) {
  const { authHeaders, session, guestId } = useContext(AuthContext);
  const { t } = useContext(AppContext);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && (session || guestId)) {
      fetchHistory();
    }
  }, [isOpen, session, guestId]);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/history`, {
        headers: authHeaders,
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error("Failed to fetch chat history:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getPreviewText = (session) => {
    // Find the first user message
    const firstUserMsg = session.messages.find(m => m.role === 'user');
    return firstUserMsg ? firstUserMsg.content : "Empty conversation";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/20 dark:bg-black/40 z-40"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-50 flex flex-col shadow-xl"
          >
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-800 dark:text-gray-200 font-semibold">
                <History size={18} />
                <span>Chat History</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {isLoading ? (
                <div className="flex justify-center p-4">
                  <span className="w-5 h-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                </div>
              ) : history.length === 0 ? (
                <div className="text-center p-4 text-sm text-gray-500 dark:text-gray-400">
                  No previous conversations
                </div>
              ) : (
                history.map((session) => (
                  <button
                    key={session.session_id}
                    onClick={() => {
                      onSelectSession(session);
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                  >
                    <div className="flex items-start gap-3">
                      <MessageSquare size={16} className="text-gray-400 mt-0.5 shrink-0 group-hover:text-blue-500 transition-colors" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium truncate">
                          {getPreviewText(session)}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-[11px] text-gray-400">
                          <Clock size={10} />
                          {new Date(session.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={() => {
                  onSelectSession(null); // Clear session
                  onClose();
                }}
                className="w-full py-2.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-sm font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
              >
                + New Chat
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
