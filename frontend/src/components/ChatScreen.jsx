import { useState, useContext, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { AuthContext } from "../context/AuthContext";
import { useChat } from "../hooks/useChat";
import MessageList from "./chat/MessageList";
import ChatInput from "./chat/ChatInput";
import ChatEmptyState from "./chat/ChatEmptyState";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ChatScreen() {
  const { t, language } = useContext(AppContext);
  const { authHeaders } = useContext(AuthContext);
  const { messages, isLoading, error, sendMessage, loadSession } = useChat();
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const hasSubmittedRef = useRef(false);

  // Pre-fill query from route state (set by Home page category/chip clicks)
  useEffect(() => {
    if (location.state?.query && !isLoading && !hasSubmittedRef.current) {
      hasSubmittedRef.current = true;
      const q = location.state.query;
      sendMessage(q, language);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, isLoading, sendMessage, language, navigate, location.pathname]);

  // Load a past session when navigated from sidebar history
  useEffect(() => {
    if (location.state?.loadSessionId) {
      const sessionId = location.state.loadSessionId;
      // fetch the session messages and load them
      fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}/api/chat/history`, {
        headers: authHeaders
      })
        .then(r => r.json())
        .then(data => {
          const found = (data.history || []).find(s => s.session_id === sessionId);
          if (found) loadSession(found);
        })
        .catch(() => {});
      navigate(location.pathname, { replace: true, state: {} });
    }
    if (location.state?.newChat) {
      loadSession(null);
      navigate(location.pathname, { replace: true, state: {} });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state?.loadSessionId, location.state?.newChat, authHeaders]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = (text) => {
    sendMessage(text, language);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-full relative">
      {/* Message area or empty state */}
      {messages.length === 0 && !isLoading ? (
        <ChatEmptyState />
      ) : (
        <MessageList
          messages={messages}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
        />
      )}

      {/* Error banner */}
      {error && (
        <div className="mx-4 mb-2 flex items-center gap-3 px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
          <AlertTriangle size={16} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            onClick={() => sendMessage(inputText, language)}
            aria-label="Retry"
            className="flex items-center gap-1 text-xs font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-red-500 rounded"
          >
            <RefreshCw size={13} />
            {t("retry") !== "retry" ? t("retry") : "Retry"}
          </button>
        </div>
      )}

      {/* Sticky input */}
      <ChatInput
        onSend={handleSend}
        isLoading={isLoading}
        inputText={inputText}
        setInputText={setInputText}
      />
    </div>
  );
}

