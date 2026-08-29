import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { useChat } from "../hooks/useChat";
import MicButton from "../components/MicButton";
import AnswerCard from "../components/AnswerCard";
import {
  AlertCircle, Pause, Play, RotateCcw, Turtle, Square,
  Mic, Clock, ChevronRight, Languages, Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const LANG_CODES = { en: "en-IN", hi: "hi-IN" };

const EXAMPLE_PHRASES = [
  { en: "My name is Ramesh.", hi: "मेरा नाम रमेश है।" },
  { en: "I am 45 years old.", hi: "मेरी उम्र 45 साल है।" },
  { en: "I am a farmer from Uttar Pradesh.", hi: "मैं उत्तर प्रदेश का किसान हूँ।" },
  { en: "Tell me about PM Kisan.", hi: "PM किसान के बारे में बताओ।" },
  { en: "What documents do I need?", hi: "मुझे कौन से दस्तावेज़ चाहिए?" },
  { en: "Am I eligible?", hi: "क्या मैं पात्र हूँ?" },
];

const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", native: "English", flag: "GB" },
  { code: "hi", label: "Hindi", native: "हिंदी", flag: "IN" },
];

function ListeningBars() {
  return (
    <div className="flex items-end gap-[3px] h-5">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-red-500"
          animate={{ height: ["6px", "20px", "6px"] }}
          transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

function MicStatusBar({ isListening, isLoading, isSpeaking, t }) {
  let label = t("voice_status_ready") || "Ready — tap the mic to speak";
  let dotClass = "bg-gray-300 dark:bg-gray-600";
  let textClass = "text-gray-400 dark:text-gray-500";
  if (isListening) {
    label = t("voice_status_listening") || "Listening…"; dotClass = "bg-red-500 animate-pulse"; textClass = "text-red-600 dark:text-red-400";
  } else if (isLoading) {
    label = t("voice_status_processing") || "Processing your query…"; dotClass = "bg-blue-500 animate-pulse"; textClass = "text-blue-600 dark:text-blue-400";
  } else if (isSpeaking) {
    label = t("voice_status_speaking") || "Speaking…"; dotClass = "bg-emerald-500 animate-pulse"; textClass = "text-emerald-600 dark:text-emerald-400";
  }
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
      <span className={`text-xs font-medium ${textClass}`}>{label}</span>
      {isListening && <ListeningBars />}
    </div>
  );
}

function OnboardingPanel({ language, onClickPhrase, t }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-violet-100 dark:bg-violet-900/40">
            <Sparkles size={13} className="text-violet-600 dark:text-violet-400" />
          </div>
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            {t("voice_examples_title") || "Examples you can say"}
          </h3>
        </div>
        <div className="space-y-1.5">
          {EXAMPLE_PHRASES.map((phrase, i) => (
            <button
              key={i}
              onClick={() => onClickPhrase(language === "hi" ? phrase.hi : phrase.en)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/60 hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-700 dark:hover:text-violet-300 border border-transparent hover:border-violet-200 dark:hover:border-violet-800 transition-all group"
            >
              <ChevronRight size={13} className="text-gray-300 dark:text-gray-600 group-hover:text-violet-500 shrink-0 transition-colors" />
              <span className="leading-snug">{language === "hi" ? phrase.hi : phrase.en}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-sky-100 dark:bg-sky-900/40">
            <Languages size={13} className="text-sky-600 dark:text-sky-400" />
          </div>
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            {t("voice_languages_title") || "Supported Languages"}
          </h3>
        </div>
        <div className="flex gap-2">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <div
              key={lang.code}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium flex-1 justify-center ${
                language === lang.code
                  ? "bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                  : "bg-gray-50 dark:bg-gray-700/60 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
              }`}
            >
              <span className="text-base">{lang.flag === "IN" ? "🇮🇳" : "🇬🇧"}</span>
              <span>{lang.native}</span>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] text-gray-400 dark:text-gray-500 text-center">
          {t("voice_language_hint") || "Change language from the toggle in the header"}
        </p>
      </div>
    </div>
  );
}

function RecentQueries({ messages, t }) {
  const userMsgs = [...messages].filter((m) => m.role === "user").reverse().slice(0, 5);
  if (userMsgs.length === 0) return null;
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40">
          <Clock size={13} className="text-amber-600 dark:text-amber-400" />
        </div>
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
          {t("voice_recent_queries") || "Recent Voice Queries"}
        </h3>
      </div>
      <div className="space-y-1.5">
        {userMsgs.map((msg) => (
          <div key={msg.id} className="flex items-start gap-2.5 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-700/60 border border-gray-100 dark:border-gray-700">
            <Mic size={12} className="text-gray-300 dark:text-gray-600 mt-0.5 shrink-0" />
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-snug line-clamp-2">{msg.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function VoiceAssistant() {
  const { language, t } = useContext(AppContext);
  const [rate, setRate] = useState(1.0);
  const bcp47 = LANG_CODES[language] || "en-IN";

  const { transcript, isListening, error: sttError, isSupported: sttSupported, startListening, stopListening } = useSpeechRecognition(bcp47);
  const { speak, pause, resume, stop, isSpeaking, isSupported: ttsSupported } = useSpeechSynthesis();
  const { messages, isLoading, error: chatError, sendMessage } = useChat();

  useEffect(() => {
    if (!isListening && transcript.trim()) sendMessage(transcript, language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening]);

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.role === "assistant" && last.data) speak(last.data.answer, LANG_CODES[last.data.language] || bcp47, rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const handleExampleClick = (text) => {
    if (isListening) stopListening();
    sendMessage(text, language);
  };

  if (!sttSupported || !ttsSupported) {
    return (
      <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto p-6 text-center space-y-4">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-2">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Voice Not Supported</h2>
        <p className="text-gray-600 dark:text-gray-400">{t("voice_not_supported")}</p>
      </div>
    );
  }

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <div className="max-w-5xl mx-auto w-full h-full flex flex-col lg:flex-row gap-6 p-4 sm:p-6 overflow-y-auto">

      {/* LEFT SIDEBAR - Onboarding */}
      <div className="w-full lg:w-72 xl:w-80 shrink-0 flex flex-col gap-4 order-2 lg:order-1">
        <OnboardingPanel language={language} onClickPhrase={handleExampleClick} t={t} />
        <RecentQueries messages={messages} t={t} />
      </div>

      {/* MAIN COLUMN - Mic + Transcript + Answer */}
      <div className="flex-1 flex flex-col items-center gap-6 order-1 lg:order-2 min-h-[70vh] lg:min-h-0">

        <div className="text-center pt-2">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t("voice_title") || "Voice Assistant"}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t("voice_subtitle") || "Speak naturally — ask about any government scheme"}</p>
        </div>

        <MicStatusBar isListening={isListening} isLoading={isLoading} isSpeaking={isSpeaking} t={t} />

        <div className="w-full flex-1 flex flex-col items-center justify-center gap-6 min-h-[120px]">
          <AnimatePresence mode="wait">
            {transcript ? (
              <motion.div key="transcript" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="w-full max-w-md">
                <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl px-6 py-4 text-center shadow-sm">
                  {isListening && <div className="absolute top-3 right-3"><ListeningBars /></div>}
                  <p className="text-lg font-medium text-gray-800 dark:text-gray-200 leading-relaxed">&quot;{transcript}&quot;</p>
                </div>
              </motion.div>
            ) : (
              <motion.p key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-base text-gray-400 dark:text-gray-500 text-center">
                {isListening ? t("listening_placeholder") : t("voice_placeholder") || "Tap the microphone and start speaking"}
              </motion.p>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isLoading && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-full font-medium text-sm">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
                {t("voice_searching_sources") || "Searching official sources…"}
              </motion.div>
            )}
          </AnimatePresence>

          {(chatError || sttError) && (
            <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl w-full max-w-md">
              <AlertCircle size={18} className="shrink-0" />
              <p className="text-sm font-medium">{chatError || `${t("voice_error")}: ${sttError}`}</p>
            </div>
          )}
        </div>

        <div className="shrink-0 z-10">
          <MicButton isListening={isListening} onClick={isListening ? stopListening : startListening} label={t(isListening ? "stop_listening" : "start_listening")} />
        </div>

        <AnimatePresence>
          {lastAssistantMsg && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 w-full pb-6">
              <AnswerCard message={lastAssistantMsg} />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button onClick={isSpeaking ? pause : resume} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-full text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500" aria-label={t(isSpeaking ? "pause" : "resume")}>
                  {isSpeaking ? <Pause size={16} /> : <Play size={16} />}
                  <span className="hidden sm:inline">{t(isSpeaking ? "pause" : "resume")}</span>
                </button>
                <button onClick={() => speak(lastAssistantMsg.data.answer, bcp47, rate)} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-full text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500" aria-label={t("repeat")}>
                  <RotateCcw size={16} />
                  <span className="hidden sm:inline">{t("repeat")}</span>
                </button>
                <button onClick={() => setRate((r) => (r === 1.0 ? 0.6 : 1.0))} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${rate === 0.6 ? "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300" : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"}`} aria-label={t("slow_speed")} aria-pressed={rate === 0.6}>
                  <Turtle size={16} />
                  <span className="hidden sm:inline">{t("slow_speed")}</span>
                </button>
                <button onClick={stop} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-full text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500" aria-label={t("stop")}>
                  <Square size={16} fill="currentColor" className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t("stop")}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
