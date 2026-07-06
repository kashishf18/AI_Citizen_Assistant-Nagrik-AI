import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

export default function Home() {
  const { t } = useContext(AppContext);
  const navigate = useNavigate();

  return (
    <div className="home-screen">
      <div className="home-content">
        <h1>{t("app_title")}</h1>
        <p className="tagline">{t("app_tagline")}</p>

        <div className="action-buttons">
          <button
            className="btn-primary btn-mic"
            disabled
            title={t("coming_soon")}
            aria-label={t("talk_to_assistant")}
          >
            <span className="icon">🎤</span>
            {t("talk_to_assistant")}
          </button>

          <button
            className="btn-secondary btn-keyboard"
            onClick={() => navigate("/chat")}
            aria-label={t("type_instead")}
          >
            <span className="icon">⌨️</span>
            {t("type_instead")}
          </button>
        </div>
      </div>
    </div>
  );
}
