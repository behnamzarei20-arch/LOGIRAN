import { useState } from 'react';
import { AuthPage } from '@/pages/auth/AuthPage';
import { useAuth } from '@/contexts/AuthContext';
import CargoAdsOwnerApp from '@/pages/owner/CargoAdsOwnerApp';

export default function OwnerRoute() {
  const { session, profile, roles, loading, signOut } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  if (loading) {
    return <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 text-slate-700">در حال بررسی حساب صاحب کالا...</main>;
  }
  if (!session || !profile) {
    return <AuthPage mode={authMode} onModeChange={setAuthMode} />;
  }
  if (!roles.includes('shipper')) {
    return (
      <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 px-4">
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-black text-slate-900">دسترسی صاحب کالا فعال نیست</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">حساب‌های تازه به‌صورت پیش‌فرض نقش راننده می‌گیرند. نقش صاحب کالا باید جداگانه و از مسیر مدیریت فعال شود؛ این صفحه به‌تنهایی مجوز جدید ایجاد نمی‌کند.</p>
          <button type="button" onClick={() => void signOut()} className="mt-5 rounded-xl bg-slate-900 px-5 py-3 font-bold text-white">خروج از حساب</button>
        </section>
      </main>
    );
  }
  return <CargoAdsOwnerApp />;
}
