import { Mic, MicOff } from "lucide-react";
import { motion } from "framer-motion";

export default function MicButton({ isListening, onClick, disabled, label }) {
  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      {isListening && (
        <>
          <motion.div
            className="absolute inset-0 rounded-full bg-red-400 opacity-20"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute inset-0 rounded-full bg-red-500 opacity-30"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
          />
        </>
      )}
      <button
        className={`relative flex items-center justify-center w-20 h-20 rounded-full shadow-lg transition-colors focus:outline-none focus:ring-4 focus:ring-offset-2 ${
          isListening 
            ? "bg-red-500 hover:bg-red-600 text-white focus:ring-red-500" 
            : "bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500"
        } disabled:opacity-50 disabled:cursor-not-allowed`}
        onClick={onClick}
        disabled={disabled}
        aria-pressed={isListening}
        aria-label={label}
      >
        {isListening ? <MicOff size={32} /> : <Mic size={32} />}
      </button>
    </div>
  );
}
