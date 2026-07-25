import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { AppContext } from "../context/AppContext";
import { LogOut, Globe } from "lucide-react";

export default function AuthButton() {
  const { session, signInWithGoogle, signOut } = useContext(AuthContext);
  const { t } = useContext(AppContext);

  if (session) {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {session.user.user_metadata.full_name || session.user.email}
        </span>
        <button 
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
          onClick={signOut}
        >
          <LogOut size={16} />
          {t("sign_out")}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button 
        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto min-h-[48px]"
        onClick={signInWithGoogle}
      >
        <Globe size={18} />
        {t("sign_in_google")}
      </button>
      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
        {t("guest_mode_notice")}
      </p>
    </div>
  );
}
