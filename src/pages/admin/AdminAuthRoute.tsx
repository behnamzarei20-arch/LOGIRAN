import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ShieldCheck, Loader2, LogOut } from 'lucide-react';
import { hasSupabaseConfig, supabase } from '@/lib/supabase';
import { AdminWorkspace } from '@/pages/admin/AdminWorkspace';
import { normalizeIranianDigits } from '@/lib/iranNationalId';

function normalizePhone(value: string): string | null {
  const digits = normalizeIranianDigits(value).replace(/\D/g, '');
  if (/^09\d{9}$/.test(digits)) return '+98' + digits.slice(1);
  if (/^989\d{9}$/.test(digits)) return '+' + digits;
  return null;
}

export default function AdminAuthRoute() {
  const [session, setSession] = useState<Session | null>(null);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      setSession(next);
      setAuthorized(false);
      setNotice('');
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setNotice('دریافت نشست احراز هویت انجام نشد.');
      setSession(data.session);
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!session) {
      setAuthorized(false);
      return;
    }
    let active = true;
    setChecking(true);
    void (async () => {
      const { data, error } = await supabase.functions.invoke('shipper-onboarding', {
        body: { action: 'admin_queue', limit: 1 },
      });
      if (!active) return;
      if (error || !data || data.ok !== true) {
        setAuthorized(false);
        const code = typeof data?.error === 'string' ? data.error : 'IDENTITY_PERMISSION_REQUIRED';
        setNotice(code === 'IDENTITY_PERMISSION_REQUIRED'
          ? 'این حساب مجوز ورود به بخش بررسی هویت را ندارد.'
          : 'اعتبارسنجی دسترسی مدیر انجام نشد. اتصال و مجوزها را بررسی کنید.');
      } else {
        setAuthorized(true);
        setNotice('');
      }
      setChecking(false);
    })();
    return () => { active = false; };
  }, [session]);

  const requestCode = async () => {
    if (busy) return;
    const normalized = normalizePhone(phone);
    if (!normalized) { setNotice('شماره موبایل معتبر وارد کنید.'); return; }
    setBusy(true);
    setNotice('');
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: normalized,
        options: { shouldCreateUser: false },
      });
      if (error) throw error;
      setPhone(normalized);
      setOtpSent(true);
      setNotice('کد ورود برای شماره ثبت‌شده ارسال شد.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'ارسال کد ورود انجام نشد.');
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async () => {
    if (busy) return;
    const normalized = normalizePhone(phone);
    if (!normalized || !/^\d{6}$/.test(otp)) { setNotice('شماره موبایل یا کد شش‌رقمی معتبر نیست.'); return; }
    setBusy(true);
    setNotice('');
    try {
      const { data, error } = await supabase.auth.verifyOtp({ phone: normalized, token: otp, type: 'sms' });
      if (error) throw error;
      if (!data.session) throw new Error('نشست معتبر از سرویس احراز هویت دریافت نشد.');
      setSession(data.session);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'تأیید کد ورود انجام نشد.');
    } finally {
      setBusy(false);
    }
  };

  const exit = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setAuthorized(false);
    setOtp('');
    setOtpSent(false);
  };

  if (!hasSupabaseConfig) {
    return <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 p-4"><section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center"><ShieldCheck size={40} className="mx-auto text-slate-400"/><h1 className="mt-4 text-xl font-black text-slate-900">ورود امن مدیریت پیکربندی نشده است</h1><p className="mt-3 text-sm leading-7 text-slate-600">پنل مدیریت فقط با Supabase Auth و مجوز سمت سرور قابل دسترسی است. ورود آزمایشی محلی در این مسیر فعال نیست.</p></section></main>;
  }

  if (checking) {
    return <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 text-slate-600"><Loader2 className="ml-2 animate-spin"/>در حال بررسی نشست و مجوز مدیریتی...</main>;
  }

  if (session && authorized) {
    return <AdminWorkspace role="reviewer" realIdentityMode onExit={() => void exit()}/>;
  }

  return (
    <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 px-4 py-8">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-900 text-white"><ShieldCheck size={28}/></div>
        <h1 className="mt-4 text-center text-xl font-black text-slate-900">ورود امن پنل مدیریت لوجیران</h1>
        <p className="mt-2 text-center text-sm leading-6 text-slate-500">ورود با کد یک‌بارمصرف انجام می‌شود و دسترسی فقط پس از بررسی مجوز سمت سرور فعال خواهد شد.</p>
        {notice && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">{notice}</p>}
        {!session ? (
          <div className="mt-5 space-y-3">
            <label className="block text-sm font-bold text-slate-700">شماره موبایل مدیر
              <input dir="ltr" inputMode="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="09xxxxxxxxx" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-left outline-none focus:border-sky-700 focus:ring-4 focus:ring-sky-100"/>
            </label>
            {otpSent && <label className="block text-sm font-bold text-slate-700">کد یک‌بارمصرف
              <input dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0,6))} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-center tracking-[0.5em] outline-none focus:border-sky-700 focus:ring-4 focus:ring-sky-100"/>
            </label>}
            {!otpSent
              ? <button type="button" disabled={busy} onClick={() => void requestCode()} className="w-full rounded-xl bg-sky-900 px-4 py-3 font-black text-white disabled:opacity-50">{busy ? 'در حال ارسال...' : 'ارسال کد ورود'}</button>
              : <button type="button" disabled={busy} onClick={() => void verifyCode()} className="w-full rounded-xl bg-sky-900 px-4 py-3 font-black text-white disabled:opacity-50">{busy ? 'در حال بررسی...' : 'تأیید و ورود'}</button>}
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <p className="rounded-xl bg-rose-50 p-3 text-sm leading-6 text-rose-800">نشست معتبر است اما مجوز مدیریتی لازم برای بررسی احراز هویت وجود ندارد یا هنوز تأیید نشده است.</p>
            <button type="button" onClick={() => void exit()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700"><LogOut size={16}/> خروج از حساب</button>
          </div>
        )}
      </section>
    </main>
  );
}
