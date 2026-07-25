import { useState, useEffect, useRef, useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { Bell, Check, Info, AlertTriangle, FileText, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const INITIAL_NOTIFICATIONS = [
  {
    id: "1",
    title: "New Scheme Match",
    message: "Based on your profile, you may be eligible for PM-KISAN.",
    type: "success",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    read: false,
    icon: "CheckCircle2",
    color: "text-green-500",
    bg: "bg-green-100 dark:bg-green-900/30",
  },
  {
    id: "2",
    title: "Application Deadline",
    message: "Post-Matric Scholarship applications close in 5 days.",
    type: "warning",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    read: false,
    icon: "AlertTriangle",
    color: "text-amber-500",
    bg: "bg-amber-100 dark:bg-amber-900/30",
  },
  {
    id: "3",
    title: "Saved Scheme Update",
    message: "Ayushman Bharat guidelines have been updated for 2024.",
    type: "info",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    read: true,
    icon: "FileText",
    color: "text-blue-500",
    bg: "bg-blue-100 dark:bg-blue-900/30",
  },
  {
    id: "4",
    title: "Government Announcement",
    message: "New state-level subsidies are now available for students.",
    type: "info",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
    read: true,
    icon: "Info",
    color: "text-indigo-500",
    bg: "bg-indigo-100 dark:bg-indigo-900/30",
  },
];

function formatTimeAgo(isoString, t) {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) return `${minutes} ${t("mins_ago") || "mins ago"}`;
  if (hours < 24) return `${hours} ${t("hours_ago") || "hours ago"}`;
  return `${days} ${t("days_ago") || "days ago"}`;
}

export default function NotificationCenter() {
  const { t } = useContext(AppContext);
  const [isOpen, setIsOpen] = useState(false);
  
  // Try to load from localStorage, fallback to initial
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("notifications");
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const popoverRef = useRef(null);

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Hydrate icons for rendering since localStorage strips functions
  const renderedNotifications = notifications.map(n => {
    let Icon = Info;
    if (n.type === "success") Icon = CheckCircle2;
    if (n.type === "warning") Icon = AlertTriangle;
    if (n.type === "info" && n.title.includes("Update")) Icon = FileText;
    return { ...n, icon: Icon };
  });

  return (
    <div className="relative" ref={popoverRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t("notifications") || "Notifications"}
        className="relative p-2 rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
      >
        <Bell size={20} />
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-red-500 border border-white dark:border-gray-900"
            />
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 origin-top-right flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/50">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                {t("notifications") || "Notifications"}
                {unreadCount > 0 && (
                  <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 py-0.5 px-2 rounded-full text-xs font-semibold">
                    {unreadCount} {t("new") || "new"}
                  </span>
                )}
              </h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors focus:outline-none"
                >
                  {t("mark_all_read") || "Mark all as read"}
                </button>
              )}
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1">
              {renderedNotifications.length === 0 ? (
                <div className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                  <Bell size={32} className="mx-auto mb-3 opacity-20" />
                  <p>{t("no_notifications") || "No new notifications."}</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-50 dark:divide-gray-700/50">
                  {renderedNotifications.map((n) => (
                    <li 
                      key={n.id} 
                      className={`relative p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30 ${n.read ? "opacity-70" : "bg-blue-50/30 dark:bg-blue-900/10"}`}
                    >
                      <div className="flex gap-3">
                        <div className={`mt-0.5 shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${n.bg} ${n.color}`}>
                          <n.icon size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold mb-0.5 ${n.read ? "text-gray-700 dark:text-gray-300" : "text-gray-900 dark:text-white"}`}>
                            {t(`notif_title_${n.id}`) || n.title}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 leading-snug">
                            {t(`notif_msg_${n.id}`) || n.message}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5 font-medium">
                            {formatTimeAgo(n.timestamp, t)}
                          </p>
                        </div>
                        {!n.read && (
                          <button
                            onClick={() => markAsRead(n.id)}
                            className="shrink-0 p-1.5 rounded-full text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-900/30 transition-colors focus:outline-none"
                            aria-label={t("mark_read") || "Mark as read"}
                          >
                            <Check size={16} />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
