import { useRef, useEffect, useContext } from "react";
import { Send, Mic, MicOff, Paperclip } from "lucide-react";
import { AppContext } from "../../context/AppContext";
import { useSpeechRecognition } from "../../hooks/useSpeechRecognition";

// Maps app language codes to BCP-47
const LANG_MAP = { en: "en-IN", hi: "hi-IN" };

export default function ChatInput({ onSend, isLoading, inputText, setInputText }) {
  const { t, language } = useContext(AppContext);
  const textareaRef = useRef(null);
  const bcp47 = LANG_MAP[language] ?? "en-IN";
  const { transcript, isListening, isSupported, startListening, stopListening } = useSpeechRecognition(bcp47);

  // When speech transcript updates, put it into the input
  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript, setInputText]);

  // Auto-expand textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [inputText]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
      // If we have a transcript when stopping, fire the send immediately
      if (transcript.trim()) {
        onSend(transcript.trim());
        setInputText("");
      }
    } else {
      setInputText("");
      startListening();
    }
  };

  const canSend = inputText.trim().length > 0 && !isLoading;

  return (
    <div className="px-4 pb-4 pt-2">
      <div className="relative flex items-end gap-2 w-full max-w-4xl mx-auto bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/80 rounded-3xl shadow-sm focus-within:border-blue-500/80 dark:focus-within:border-blue-500/85 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200">
        {/* ChatGPT-style Circular Plus Button */}
        <button
          type="button"
          disabled
          aria-label="Upload document (coming soon)"
          title="Document upload — coming soon"
          className="shrink-0 self-end mb-2 ml-2.5 p-2 bg-gray-150 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 dark:text-gray-400 rounded-full transition-colors cursor-not-allowed flex items-center justify-center"
        >
          <span className="text-lg font-bold leading-none mt-[-2px]">+</span>
        </button>

        {/* Auto-expanding textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "Listening…" : (t("chat_placeholder") !== "chat_placeholder" ? t("chat_placeholder") : "Ask about any government scheme…")}
          aria-label="Chat input"
          disabled={isLoading || isListening}
          className="flex-1 resize-none bg-transparent py-3.5 px-2 text-sm md:text-base text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none max-h-[200px] leading-relaxed"
        />

        {/* Right side actions panel (Mic + Send) */}
        <div className="flex items-center gap-2 mb-2 mr-2">
          {/* Mic button — circular */}
          {isSupported && (
            <button
              type="button"
              onClick={handleMicClick}
              aria-label={isListening ? "Stop listening" : "Start voice input"}
              className={`shrink-0 p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                isListening
                  ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 animate-pulse"
                  : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-150 dark:hover:bg-gray-700"
              }`}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}

          {/* Send button — circular pill styled like ChatGPT */}
          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            aria-label="Send message"
            className={`shrink-0 p-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
              canSend
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 active:scale-95"
                : "bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-650 cursor-not-allowed"
            }`}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
      <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 mt-2">
        {t("press_enter_to_send") || "Press"} <kbd className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-mono text-[9px]">Enter</kbd> {t("to_send") || "to send,"}{" "}
        <kbd className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-mono text-[9px]">Shift+Enter</kbd> {t("for_new_line") || "for a new line"}
      </p>
    </div>
  );
}
