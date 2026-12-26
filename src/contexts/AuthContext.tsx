import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { Profile } from '@/types';
import { hasSupabaseConfig, isDemoAuthMode, supabase } from '@/lib/supabase';

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  requestOtp: (phone: string) => Promise<{ error: string | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateAvatar: (avatarUrl: string | null) => Promise<void>;
}

type DemoUser = Profile & { email: string };
const USERS_KEY = 'bbberah-demo-users';
const CURRENT_KEY = 'bbberah-demo-current';

function normalizeIranPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (/^09\d{9}$/.test(digits)) return '+98' + digits.slice(1);
  if (/^989\d{9}$/.test(digits)) return '+' + digits;
  return null;
}

function readDemoUsers(): DemoUser[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(USERS_KEY) || '[]');
    return Array.isArray(value) ? value as DemoUser[] : [];
  } catch {
    return [];
  }
}

function createDemoSession(user: DemoUser): Session {
  return {
    access_token: 'demo-access-token',
    refresh_token: 'demo-refresh-token',
    expires_in: 2592000,
    expires_at: Math.floor(Date.now() / 1000) + 2592000,
    token_type: 'bearer',
    user: {
      id: user.id,
      aud: 'authenticated',
      role: 'authenticated',
      email: user.email || undefined,
      phone: user.phone || undefined,
      app_metadata: { provider: 'demo' },
      user_metadata: { full_name: user.full_name, phone: user.phone },
      identities: [],
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
  } as Session;
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, role, phone, full_name, avatar_url, status, city, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error('دریافت اطلاعات حساب انجام نشد. لطفاً دوباره تلاش کنید.');
  return data as Profile | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoAuthMode) {
      try {
        const id = window.localStorage.getItem(CURRENT_KEY);
        const user = id ? readDemoUsers().find(item => item.id === id) : undefined;
        if (user) {
          const avatar = window.localStorage.getItem('bbberah-avatar-' + id);
          const restored = { ...user, avatar_url: avatar || user.avatar_url || null };
          setProfile(restored);
          setSession(createDemoSession(restored));
        } else {
          window.localStorage.removeItem(CURRENT_KEY);
        }
      } catch {
        setProfile(null);
        setSession(null);
      }
      setLoading(false);
      return;
    }

    if (!hasSupabaseConfig) {
      setLoading(false);
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession) {
        setProfile(null);
        return;
      }
      // Defer the profile query until the Auth callback releases its internal lock.
      window.setTimeout(() => {
        void fetchProfile(nextSession.user.id)
          .then(nextProfile => { if (active) setProfile(nextProfile); })
          .catch(() => { if (active) setProfile(null); });
      }, 0);
    });

    void supabase.auth.getSession()
      .then(async ({ data, error }) => {
        if (error) throw error;
        if (!active) return;
        setSession(data.session);
        if (data.session) {
          const nextProfile = await fetchProfile(data.session.user.id);
          if (active) setProfile(nextProfile);
        } else if (active) {
          setProfile(null);
        }
      })
      .catch(() => {
        if (active) {
          setSession(null);
          setProfile(null);
        }
      })
      .finally(() => { if (active) setLoading(false); });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const requestOtp = useCallback(async (phone: string) => {
    if (isDemoAuthMode) return { error: null };
    if (!hasSupabaseConfig) {
      return { error: 'اتصال احراز هویت هنوز پیکربندی نشده است؛ ورود واقعی در این نسخه فعال نیست.' };
    }
    const e164Phone = normalizeIranPhone(phone);
    if (!e164Phone) return { error: 'شماره تلفن معتبر نیست.' };

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: e164Phone,
        options: { shouldCreateUser: true },
      });
      return { error: error?.message || null };
    } catch {
      return { error: 'ارتباط با سرویس ارسال کد برقرار نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.' };
    }
  }, []);

  const verifyOtp = useCallback(async (phone: string, token: string) => {
    if (isDemoAuthMode) {
      if (token !== '123456') return { error: 'کد ورود آزمایشی صحیح نیست.' };
      try {
        const normalizedPhone = normalizeIranPhone(phone);
        if (!normalizedPhone) return { error: 'شماره تلفن معتبر نیست.' };
        const users = readDemoUsers();
        let user = users.find(item => item.phone === normalizedPhone || item.phone === phone.trim());
        if (!user) {
          const now = new Date().toISOString();
          let id: string;
          try { id = crypto.randomUUID(); } catch { id = 'demo-' + Date.now(); }
          user = {
            id,
            email: '',
            role: 'driver',
            full_name: '',
            phone: normalizedPhone,
            avatar_url: null,
            status: 'active',
            city: null,
            created_at: now,
            updated_at: now,
          };
          window.localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
        }
        window.localStorage.setItem(CURRENT_KEY, user.id);
        setProfile(user);
        setSession(createDemoSession(user));
        return { error: null };
      } catch {
        return { error: 'ورود آزمایشی انجام نشد. لطفاً دوباره تلاش کنید.' };
      }
    }

    if (!hasSupabaseConfig) {
      return { error: 'اتصال احراز هویت پیکربندی نشده است؛ امکان تأیید کد وجود ندارد.' };
    }
    const e164Phone = normalizeIranPhone(phone);
    if (!e164Phone) return { error: 'شماره تلفن معتبر نیست.' };

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: e164Phone,
        token,
        type: 'sms',
      });
      if (error) return { error: error.message };
      if (!data.session) return { error: 'نشست معتبری از سرویس احراز هویت دریافت نشد.' };

      const nextProfile = await fetchProfile(data.session.user.id);
      if (!nextProfile) {
        await supabase.auth.signOut();
        return { error: 'پرونده کاربری ایجاد نشده است؛ لطفاً با پشتیبانی تماس بگیرید.' };
      }
      if (nextProfile.status === 'suspended') {
        await supabase.auth.signOut();
        return { error: 'این حساب کاربری تعلیق شده است.' };
      }
      setSession(data.session);
      setProfile(nextProfile);
      return { error: null };
    } catch (profileError) {
      await supabase.auth.signOut().catch(() => undefined);
      return {
        error: profileError instanceof Error ? profileError.message : 'دریافت پرونده کاربری ناموفق بود.',
      };
    }
  }, []);

  const signOut = useCallback(async () => {
    if (isDemoAuthMode) {
      window.localStorage.removeItem(CURRENT_KEY);
    } else if (hasSupabaseConfig) {
      const { error } = await supabase.auth.signOut();
      if (error) return;
    }
    setSession(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session) return;
    if (isDemoAuthMode) {
      const user = readDemoUsers().find(item => item.id === session.user.id);
      if (user) setProfile(user);
      return;
    }
    const nextProfile = await fetchProfile(session.user.id);
    setProfile(nextProfile);
  }, [session]);

  const updateAvatar = useCallback(async (avatarUrl: string | null) => {
    if (!session) return;
    if (isDemoAuthMode) {
      const users = readDemoUsers();
      const index = users.findIndex(item => item.id === session.user.id);
      if (index >= 0) {
        const updated = { ...users[index], avatar_url: avatarUrl, updated_at: new Date().toISOString() };
        users[index] = updated;
        window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
        setProfile(updated);
      }
      if (avatarUrl) window.localStorage.setItem('bbberah-avatar-' + session.user.id, avatarUrl);
      else window.localStorage.removeItem('bbberah-avatar-' + session.user.id);
      return;
    }
    if (!hasSupabaseConfig) return;
    const { data, error } = await supabase
      .from('profiles')
      .update({ avatar_url: avatarUrl })
      .eq('id', session.user.id)
      .select('id, role, phone, full_name, avatar_url, status, city, created_at, updated_at')
      .single();
    if (error) throw error;
    setProfile(data as Profile);
  }, [session]);

  return (
    <AuthContext.Provider value={{
      session, profile, loading, isDemoMode: isDemoAuthMode,
      requestOtp, verifyOtp, signOut, refreshProfile, updateAvatar,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
