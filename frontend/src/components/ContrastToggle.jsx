import { useContext } from "react";
import { AppContext } from "../context/AppContext";

export default function ContrastToggle() {
  const { highContrast, setHighContrast } = useContext(AppContext);

  return (
    <button
      className="toggle-btn"
      onClick={() => setHighContrast((prev) => !prev)}
      aria-label="Toggle high contrast mode"
      title="Toggle high contrast mode"
    >
      {highContrast ? "☀️" : "🌓"}
    </button>
  );
}
