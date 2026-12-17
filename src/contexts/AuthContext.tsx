import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile, UserRole } from '@/types';

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  activeRoles: UserRole[];
  loading: boolean;
  requestOtp: (phone: string) => Promise<{ error: string | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: (userId?: string) => Promise<void>;
  updateAvatar: (avatarUrl: string | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const VALID_ROLES: UserRole[] = ['driver', 'shipper', 'admin'];

function normalizeIranianPhone(value: string): string {
  const digits = value.trim().replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/\D/g, '');
  if (/^09\d{9}$/.test(digits)) return `+98${digits.slice(1)}`;
  if (/^989\d{9}$/.test(digits)) return `+${digits}`;
  if (/^9\d{9}$/.test(digits)) return `+98${digits}`;
  throw new Error('شماره موبایل معتبر نیست.');
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'عملیات انجام نشد. دوباره تلاش کنید.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeRoles, setActiveRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async (userIdOverride?: string) => {
    const userId = userIdOverride ?? session?.user.id;
    if (!userId) {
      setProfile(null);
      setActiveRoles([]);
      return;
    }
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id, phone, full_name, avatar_url, status, city, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();
    if (profileError) throw profileError;
    if (!profileData) {
      setProfile(null);
      setActiveRoles([]);
      return;
    }
    const nextProfile = profileData as Profile;
    setProfile(nextProfile);
    if (nextProfile.status !== 'active') {
      setActiveRoles([]);
      return;
    }
    const { data: memberships, error: membershipError } = await supabase
      .from('user_role_memberships')
      .select('role')
      .eq('user_id', userId)
      .eq('status', 'active');
    if (membershipError) throw membershipError;
    const roles = (memberships ?? [])
      .map(row => row.role as UserRole)
      .filter((role, index, all) => VALID_ROLES.includes(role) && all.indexOf(role) === index);
    setActiveRoles(roles);
  }, [session?.user.id]);

  useEffect(() => {
    let alive = true;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (alive) setSession(nextSession);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) console.error('Auth session restore failed:', error);
      setSession(data.session);
      setLoading(false);
    }).catch(error => {
      if (!alive) return;
      console.error('Auth session restore failed:', error);
      setLoading(false);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let alive = true;
    if (!session) {
      setProfile(null);
      setActiveRoles([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    void refreshProfile()
      .catch(error => {
        console.error('Profile load failed:', error);
        if (alive) {
          setProfile(null);
          setActiveRoles([]);
        }
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [session?.user.id, refreshProfile]);

  const requestOtp = useCallback(async (phone: string) => {
    try {
      const normalizedPhone = normalizeIranianPhone(phone);
      const { error } = await supabase.auth.signInWithOtp({
        phone: normalizedPhone,
        options: { shouldCreateUser: true },
      });
      return { error: error?.message ?? null };
    } catch (error) {
      return { error: messageOf(error) };
    }
  }, []);

  const verifyOtp = useCallback(async (phone: string, token: string) => {
    try {
      const normalizedPhone = normalizeIranianPhone(phone);
      const cleanToken = token.replace(/\D/g, '');
      if (!/^\d{6}$/.test(cleanToken)) return { error: 'کد تأیید باید شش رقم باشد.' };
      const { data, error } = await supabase.auth.verifyOtp({
        phone: normalizedPhone,
        token: cleanToken,
        type: 'sms',
      });
      if (error) return { error: error.message };
      if (!data.session) return { error: 'نشست معتبر از سرویس احراز هویت دریافت نشد.' };
      const { error: profileError } = await supabase.rpc('ensure_profile', { p_full_name: '' });
      if (profileError) return { error: `ورود انجام شد اما ساخت پروفایل کامل نشد: ${profileError.message}` };
      const currentPath = window.location.pathname.replace(/\/$/, '');
      const adminRoute = currentPath.endsWith('/admin') || new URLSearchParams(window.location.search).has('admin');
      const requestedRole = currentPath.endsWith('/owner') ? 'shipper' : adminRoute ? null : 'driver';
      if (requestedRole) {
        const { error: roleError } = await supabase.rpc('request_role_membership', { p_role: requestedRole });
        if (roleError) return { error: `ورود انجام شد اما فعال‌سازی نقش کامل نشد: ${roleError.message}` };
      }
      setSession(data.session);
      await refreshProfile(data.session.user.id);
      return { error: null };
    } catch (error) {
      return { error: messageOf(error) };
    }
  }, [refreshProfile]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setSession(null);
    setProfile(null);
    setActiveRoles([]);
  }, []);

  const updateAvatar = useCallback(async (avatarUrl: string | null) => {
    const userId = session?.user.id;
    if (!userId) throw new Error('برای تغییر تصویر باید وارد حساب شوید.');
    const { error } = await supabase.from('profiles')
      .update({ avatar_url: avatarUrl })
      .eq('id', userId);
    if (error) throw error;
    await refreshProfile();
  }, [session?.user.id, refreshProfile]);

  return <AuthContext.Provider value={{ session, profile, activeRoles, loading, requestOtp, verifyOtp, signOut, refreshProfile, updateAvatar }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
