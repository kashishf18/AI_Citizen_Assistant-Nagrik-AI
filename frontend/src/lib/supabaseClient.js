import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Dummy client — used when Supabase is not configured yet.
// Prevents the app from crashing so you can still test other features.
const dummyClient = {
  auth: {
    getSession: async () => ({ data: { session: null } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signInWithOAuth: () => console.warn("Supabase not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env.local"),
    signOut: async () => {},
    getUser: async () => ({ data: { user: null } }),
  },
  table: () => ({ select: () => ({ eq: () => ({ execute: async () => ({ data: [] }) }) }) }),
};

// Only create a real client if the URL looks valid
const isValidUrl = (url) => {
  try { return url && new URL(url).protocol.startsWith("http"); }
  catch { return false; }
};

export const supabase = isValidUrl(supabaseUrl) && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : dummyClient;

