import { motion, AnimatePresence } from "framer-motion";
import AIResponseCard from "./AIResponseCard";
import NoSchemeFound from "./NoSchemeFound";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

function TypingIndicator() {
  return (
    <div className="flex items-end gap-3 w-full max-w-full">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
        AI
      </div>
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 rounded-full bg-blue-400"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function UserBubble({ text }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-end py-2"
    >
      <div className="max-w-[70%] bg-[#8c3a77] text-white rounded-3xl px-5 py-2.5 shadow-sm">
        <p className="text-sm md:text-base leading-relaxed break-words">{text}</p>
      </div>
    </motion.div>
  );
}

function AssistantBubble({ message }) {
  const { data } = message;
  const isNoScheme = data?.abstained && data?.suggested_schemes !== undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-4 w-full max-w-full py-4"
    >
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm mt-1">
        AI
      </div>
      <div className="flex-1 min-w-0">
        {isNoScheme ? (
          <NoSchemeFound data={data} />
        ) : (
          <AIResponseCard message={message} />
        )}
      </div>
    </motion.div>
  );
}

export default function MessageList({ messages, isLoading, messagesEndRef }) {
  const { t } = useContext(AppContext);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg) =>
            msg.role === "user" ? (
              <UserBubble key={msg.id} text={msg.text} />
            ) : (
              <AssistantBubble key={msg.id} message={msg} />
            )
          )}

          {isLoading && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <TypingIndicator />
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
