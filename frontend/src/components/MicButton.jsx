export default function MicButton({ isListening, onClick, disabled, label }) {
  return (
    <button
      className={`mic-button ${isListening ? "mic-button--listening" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isListening}
      aria-label={label}
      style={{ minWidth: "72px", minHeight: "72px" }}
    >
      🎤
    </button>
  );
}
