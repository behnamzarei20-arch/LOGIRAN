import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { AccountRole, Profile } from '@/types';
import { hasSupabaseConfig, isDemoAuthMode, supabase } from '@/lib/supabase';

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  roles: AccountRole[];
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

async function fetchAccount(userId: string): Promise<{ profile: Profile; roles: AccountRole[] }> {
  const [profileResult, membershipResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, role, phone, full_name, avatar_url, status, city, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('user_role_memberships')
      .select('role')
      .eq('user_id', userId)
      .eq('status', 'active'),
  ]);

  if (profileResult.error || membershipResult.error) {
    throw new Error('بررسی دسترسی حساب انجام نشد. لطفاً دوباره تلاش کنید.');
  }
  if (!profileResult.data) throw new Error('پرونده کاربری ایجاد نشده است؛ لطفاً با پشتیبانی تماس بگیرید.');

  const profile = profileResult.data as Profile;
  if (profile.status === 'suspended') throw new Error('این حساب کاربری تعلیق شده است.');
  if (profile.status !== 'active') throw new Error('وضعیت این حساب اجازه ورود نمی‌دهد.');

  const roles = [...new Set((membershipResult.data ?? [])
    .map((membership) => membership.role)
    .filter((role): role is AccountRole => role === 'driver' || role === 'shipper'))];
  if (roles.length === 0) throw new Error('این حساب هیچ نقش فعالی برای استفاده از لوجیران ندارد.');

  return { profile, roles };
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AccountRole[]>([]);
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
          setRoles(restored.role === 'driver' || restored.role === 'shipper' ? [restored.role] : []);
          setSession(createDemoSession(restored));
        } else {
          window.localStorage.removeItem(CURRENT_KEY);
        }
      } catch {
        setProfile(null);
        setRoles([]);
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
      setProfile(null);
      setRoles([]);
      if (!nextSession) return;
      // Defer account queries until the Auth callback releases its internal lock.
      window.setTimeout(() => {
        void fetchAccount(nextSession.user.id)
          .then(account => {
            if (!active) return;
            setProfile(account.profile);
            setRoles(account.roles);
          })
          .catch(() => {
            if (!active) return;
            setProfile(null);
            setRoles([]);
          });
      }, 0);
    });

    void supabase.auth.getSession()
      .then(async ({ data, error }) => {
        if (error) throw error;
        if (!active) return;
        setSession(data.session);
        if (data.session) {
          const account = await fetchAccount(data.session.user.id);
          if (active) {
            setProfile(account.profile);
            setRoles(account.roles);
          }
        } else if (active) {
          setProfile(null);
          setRoles([]);
        }
      })
      .catch(() => {
        if (active) {
          setSession(null);
          setProfile(null);
          setRoles([]);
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
        setRoles(user.role === 'driver' || user.role === 'shipper' ? [user.role] : []);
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

      const account = await fetchAccount(data.session.user.id);
      setSession(data.session);
      setProfile(account.profile);
      setRoles(account.roles);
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
    setRoles([]);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session) return;
    if (isDemoAuthMode) {
      const user = readDemoUsers().find(item => item.id === session.user.id);
      if (user) setProfile(user);
      return;
    }
    try {
      const account = await fetchAccount(session.user.id);
      setProfile(account.profile);
      setRoles(account.roles);
    } catch (error) {
      setProfile(null);
      setRoles([]);
      throw error;
    }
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
      session, profile, roles, loading, isDemoMode: isDemoAuthMode,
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
