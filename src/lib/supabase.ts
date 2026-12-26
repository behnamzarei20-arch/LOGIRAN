import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

// Real auth remains disabled in hosted builds until the profile-provisioning migration and SMS provider are approved for Production.
export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey && import.meta.env.VITE_AUTH_ENABLED === 'true');
// Demo authentication is opt-in. Production builds never silently fall back to local accounts.
export const isDemoAuthMode = import.meta.env.VITE_AUTH_MODE === 'demo';

const unavailableSupabase = {
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => undefined } },
    }),
    signInWithOtp: async () => ({
      data: { user: null, session: null },
      error: { message: 'اتصال به سرویس حساب کاربری هنوز تنظیم نشده است.' },
    }),
    verifyOtp: async () => ({
      data: { user: null, session: null },
      error: { message: 'اتصال به سرویس حساب کاربری هنوز تنظیم نشده است.' },
    }),
    signOut: async () => ({ error: null }),
  },
} as unknown as SupabaseClient;

export const supabase: SupabaseClient = hasSupabaseConfig
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : unavailableSupabase;
