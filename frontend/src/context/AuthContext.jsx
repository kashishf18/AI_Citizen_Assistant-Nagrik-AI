import { createContext, useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";

export const AuthContext = createContext(null);

function getOrCreateGuestId() {
  let id = localStorage.getItem("guest_user_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("guest_user_id", id);
  }
  return id;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [guestId] = useState(getOrCreateGuestId);

    useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, currentSession) => {
      setSession(currentSession);
      
      // Phase 9: Guest migration
      if (_event === 'SIGNED_IN' && currentSession) {
        const storedGuestId = localStorage.getItem("guest_user_id");
        if (storedGuestId) {
          try {
            await fetch("http://localhost:8000/api/user/migrate-guest", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json", 
                Authorization: `Bearer ${currentSession.access_token}` 
              },
              body: JSON.stringify({ guest_id: storedGuestId }),
            });
            localStorage.removeItem("guest_user_id");
          } catch (e) {
            console.error("Migration failed:", e);
          }
        }
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(() => {
    supabase.auth.signInWithOAuth({ provider: "google" });
  }, []);

  const signOut = useCallback(() => supabase.auth.signOut(), []);

  // Auth headers to attach to every backend fetch call:
  const authHeaders = session
    ? { Authorization: `Bearer ${session.access_token}` }
    : { "X-Guest-Id": guestId };

  return (
    <AuthContext.Provider value={{ session, guestId, signInWithGoogle, signOut, authHeaders, isAuthenticated: !!session }}>
      {children}
    </AuthContext.Provider>
  );
}
