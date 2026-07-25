import { useState, useCallback, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export function useChat() {
  const { authHeaders } = useContext(AuthContext);
  const [messages, setMessages] = useState([]); // { id, role: 'user'|'assistant', text, data? }
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (text, language) => {
    if (!text.trim()) return;

    const userMsg = { id: crypto.randomUUID(), role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ message: text, language, session_id: sessionId }),
      });

      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      const data = await res.json();

      const assistantMsg = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: data.answer,
        data, // full response: sources, confidence, abstained, language
      };
      if (data.session_id) {
        setSessionId(data.session_id);
      }
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, authHeaders]);

  // Load a past session from history into the chat view
  const loadSession = useCallback((session) => {
    if (!session) {
      // Start a new blank chat
      setMessages([]);
      setSessionId(null);
      setError(null);
      return;
    }

    // Convert DB messages to UI messages
    const uiMessages = session.messages.map((m) => ({
      id: m.id || crypto.randomUUID(),
      role: m.role, // 'user' or 'assistant'
      text: m.content,
      data: m.role === "assistant" ? { answer: m.content, sources: m.sources || [] } : undefined,
    }));

    setMessages(uiMessages);
    setSessionId(session.session_id);
    setError(null);
  }, []);

  return { messages, isLoading, error, sendMessage, loadSession };
}
