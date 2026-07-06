import { useState, useContext, useEffect, useRef } from "react";
import { AppContext } from "../context/AppContext";
import { useChat } from "../hooks/useChat";
import AnswerCard from "./AnswerCard";

export default function ChatScreen() {
  const { t, language } = useContext(AppContext);
  const { messages, isLoading, error, sendMessage } = useChat();
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    sendMessage(inputText, language);
    setInputText("");
  };

  return (
    <div className="chat-screen">
      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`message-bubble message-bubble--${msg.role}`}
          >
            {msg.role === "user" ? (
              <p>{msg.text}</p>
            ) : (
              <AnswerCard message={msg} />
            )}
          </div>
        ))}
        {isLoading && (
          <div className="message-bubble message-bubble--assistant typing-indicator">
            {t("typing_indicator")}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button
            onClick={() => sendMessage(inputText, language)}
            className="retry-btn"
          >
            {t("retry")}
          </button>
        </div>
      )}

      <form className="chat-input-area" onSubmit={handleSubmit}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={t("chat_placeholder")}
          aria-label={t("chat_placeholder")}
          disabled={isLoading}
        />
        <button type="submit" disabled={!inputText.trim() || isLoading}>
          {t("send")}
        </button>
      </form>
    </div>
  );
}
