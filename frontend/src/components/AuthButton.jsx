import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { AppContext } from "../context/AppContext";

export default function AuthButton() {
  const { session, signInWithGoogle, signOut } = useContext(AuthContext);
  const { t } = useContext(AppContext);

  if (session) {
    return (
      <div className="auth-profile">
        <span className="auth-name">{session.user.user_metadata.full_name || session.user.email}</span>
        <button className="btn-secondary" onClick={signOut} style={{ minHeight: 48 }}>
          {t("sign_out")}
        </button>
      </div>
    );
  }

  return (
    <div className="auth-login">
      <button className="btn-primary" onClick={signInWithGoogle} style={{ minHeight: 48 }}>
        🌐 {t("sign_in_google")}
      </button>
      <p className="guest-notice">{t("guest_mode_notice")}</p>
    </div>
  );
}
