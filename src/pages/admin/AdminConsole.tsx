import { useAuth } from '@/contexts/AuthContext';
import { IdentityVerificationQueue } from '@/pages/admin/IdentityVerificationQueue';
import { LogOut, ShieldCheck } from 'lucide-react';

export function AdminConsole() {
  const { profile, signOut } = useAuth();
  return <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-800">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-white"><ShieldCheck size={22}/></span>
          <div><b className="block text-lg font-black">لوجیران · مدیریت</b><span className="text-xs text-slate-500">{profile?.full_name || 'مدیر سامانه'}</span></div>
        </div>
        <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"><LogOut size={16}/>خروج</button>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-6">
      <IdentityVerificationQueue/>
    </main>
    <footer className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-400">این بخش عملیاتی و متصل به سرور است؛ سایر بخش‌های پنل تا بازطراحی و اتصال داده واقعی فعال نشده‌اند.</footer>
  </div>;
}
