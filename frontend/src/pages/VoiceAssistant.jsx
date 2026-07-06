import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { useChat } from "../hooks/useChat";
import MicButton from "../components/MicButton";
import AnswerCard from "../components/AnswerCard";

const LANG_CODES = { en: "en-IN", hi: "hi-IN" };

export default function VoiceAssistant() {
  const { language, t } = useContext(AppContext);
  const [rate, setRate] = useState(1.0);
  const bcp47 = LANG_CODES[language] || "en-IN";

  const {
    transcript, isListening, error: sttError, isSupported: sttSupported,
    startListening, stopListening,
  } = useSpeechRecognition(bcp47);

  const { speak, pause, resume, stop, isSpeaking, isSupported: ttsSupported } =
    useSpeechSynthesis();

  const { messages, isLoading, error: chatError, sendMessage } = useChat();

  // When a final transcript arrives (listening stopped, transcript non-empty), auto-send it.
  useEffect(() => {
    if (!isListening && transcript.trim()) {
      sendMessage(transcript, language);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening]);

  // When a new assistant message arrives, speak it aloud automatically.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.role === "assistant" && last.data) {
      speak(last.data.answer, LANG_CODES[last.data.language] || bcp47, rate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  if (!sttSupported || !ttsSupported) {
    return (
      <div className="voice-unsupported">
        <p>{t("voice_not_supported")}</p>
        {/* TODO (stretch): fall back to /api/voice/transcribe + /api/voice/synthesize here */}
      </div>
    );
  }

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <div className="voice-screen">
      <div className="mic-container">
        <MicButton
          isListening={isListening}
          onClick={isListening ? stopListening : startListening}
          label={t(isListening ? "stop_listening" : "start_listening")}
        />
        <p className="mic-status-text">
          {isListening ? t("listening_placeholder") : t("talk_to_assistant")}
        </p>
      </div>

      {transcript && <p className="live-transcript">"{transcript}"</p>}
      {isLoading && <p className="typing-indicator">{t("typing_indicator")}</p>}
      {chatError && <p className="error-banner">{chatError}</p>}
      {sttError && <p className="error-banner">{t("voice_error")}: {sttError}</p>}

      {lastAssistantMsg && (
        <div className="voice-answer-container">
          <AnswerCard message={lastAssistantMsg} />
          <div className="voice-controls">
            <button onClick={isSpeaking ? pause : resume} style={{ minHeight: 48, minWidth: 48 }}>
              {isSpeaking ? "⏸️" : "▶️"} {t(isSpeaking ? "pause" : "resume")}
            </button>
            <button onClick={() => speak(lastAssistantMsg.data.answer, bcp47, rate)} style={{ minHeight: 48, minWidth: 48 }}>
              🔁 {t("repeat")}
            </button>
            <button onClick={() => setRate((r) => (r === 1.0 ? 0.6 : 1.0))} style={{ minHeight: 48, minWidth: 48 }}>
              🐢 {t("slow_speed")}
            </button>
            <button onClick={stop} style={{ minHeight: 48, minWidth: 48 }}>
              ⏹️ {t("stop")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
