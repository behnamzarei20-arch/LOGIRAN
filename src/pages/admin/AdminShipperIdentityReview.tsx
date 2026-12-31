import { useCallback, useEffect, useState } from 'react';
import { Check, Clock3, FileCheck2, FileImage, FileVideo2, RefreshCw, ShieldCheck, X, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type EvidenceKind = 'national_id_front' | 'national_id_back' | 'face_video';
type IdentityItem = {
  id: string;
  user_id: string;
  status: string;
  national_id_last4: string | null;
  submitted_at: string | null;
  created_at: string;
  reviewer_note?: string | null;
  evidence: Array<{ evidence_kind: EvidenceKind; content_type: string; size_bytes: number }>;
};
type RoleRequest = { id: string; user_id: string; status: string; requested_at: string; decision_note?: string | null };
type SignedFile = { url: string; expiresAt: number };

const evidenceLabels: Record<EvidenceKind, string> = {
  national_id_front: 'روی کارت ملی',
  national_id_back: 'پشت کارت ملی',
  face_video: 'ویدیوی چهره',
};

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('shipper-onboarding', { body });
  if (error) {
    let message = error.message || 'ارتباط با سرویس بررسی مدارک برقرار نشد.';
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      try {
        const result = await context.clone().json() as { error?: unknown };
        if (typeof result.error === 'string') message = result.error;
      } catch {
        // Keep the SDK error.
      }
    }
    throw new Error(message);
  }
  if (!data || typeof data !== 'object' || data.ok !== true) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'پاسخ سرور معتبر نیست.');
  }
  return data as T;
}

const dateTime = (value: string | null) => value
  ? new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  : '—';
const number = (value: number) => new Intl.NumberFormat('fa-IR').format(value);

export default function AdminShipperIdentityReview() {
  const [identities, setIdentities] = useState<IdentityItem[]>([]);
  const [roleRequests, setRoleRequests] = useState<RoleRequest[]>([]);
  const [files, setFiles] = useState<Record<string, SignedFile>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setNotice('');
    try {
      const [identityResult, roleResult] = await Promise.all([
        call<{ items: IdentityItem[] }>({ action: 'admin_queue', limit: 50 }),
        call<{ items: RoleRequest[] }>({ action: 'admin_role_queue', limit: 50 }),
      ]);
      setIdentities(identityResult.items ?? []);
      setRoleRequests(roleResult.items ?? []);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'دریافت صف بررسی انجام نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const openFile = async (submissionId: string, kind: EvidenceKind) => {
    const key = submissionId + ':' + kind;
    setBusy(key);
    try {
      let file = files[key];
      if (!file || file.expiresAt < Date.now() + 5000) {
        const result = await call<{ signed_url: string; expires_in: number }>({
          action: 'admin_file_url',
          submission_id: submissionId,
          evidence_kind: kind,
        });
        file = { url: result.signed_url, expiresAt: Date.now() + result.expires_in * 1000 };
        setFiles(current => ({ ...current, [key]: file! }));
      }
      window.open(file.url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'دریافت لینک امن فایل انجام نشد.');
    } finally {
      setBusy(null);
    }
  };

  const reviewIdentity = async (item: IdentityItem, decision: 'verified' | 'rejected' | 'needs_correction') => {
    const key = item.id + ':' + decision;
    setBusy(key);
    try {
      await call({ action: 'admin_review', submission_id: item.id, decision });
      setNotice(decision === 'verified' ? 'احراز هویت تأیید شد.' : decision === 'rejected' ? 'پرونده رد شد.' : 'اصلاح مدارک درخواست شد.');
      setFiles(current => Object.fromEntries(Object.entries(current).filter(([fileKey]) => !fileKey.startsWith(item.id + ':'))));
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'ثبت تصمیم انجام نشد.');
    } finally {
      setBusy(null);
    }
  };

  const decideRole = async (item: RoleRequest, decision: 'approved' | 'rejected') => {
    const key = item.id + ':' + decision;
    setBusy(key);
    try {
      await call({ action: 'admin_role_decision', request_id: item.id, decision });
      setNotice(decision === 'approved' ? 'نقش صاحب کالا فعال شد.' : 'درخواست نقش رد شد.');
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'ثبت تصمیم نقش انجام نشد.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">احراز هویت و درخواست نقش صاحب کالا</h1>
          <p className="mt-1 text-xs leading-5 text-slate-500">بررسی انسانی مدارک و فعال‌سازی نقش فقط از طریق مجوز سمت سرور انجام می‌شود.</p>
        </div>
        <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-50">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''}/> تازه‌سازی صف
        </button>
      </div>

      {notice && <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm font-bold leading-6 text-sky-900">{notice}</div>}

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4"><span className="text-xs text-slate-500">پرونده‌های در انتظار</span><b className="mt-1 block text-2xl tabular-nums">{number(identities.length)}</b></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4"><span className="text-xs text-slate-500">درخواست‌های نقش</span><b className="mt-1 block text-2xl tabular-nums">{number(roleRequests.length)}</b></div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2"><ShieldCheck size={18} className="text-sky-800"/><h2 className="font-black text-slate-900">صف احراز هویت</h2></div>
        {loading && <p className="rounded-xl bg-white p-4 text-sm text-slate-500">در حال دریافت پرونده‌ها...</p>}
        {!loading && identities.length === 0 && <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">پرونده‌ای برای بررسی وجود ندارد.</p>}
        {identities.map(item => (
          <article key={item.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><b className="block text-sm text-slate-900">پرونده {item.id.slice(0, 8)}</b><span className="mt-1 block text-xs text-slate-500">شناسه کاربر: {item.user_id}</span></div>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-800">در انتظار بررسی</span>
            </div>
            {item.reviewer_note && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">یادداشت داخلی بازبین: {item.reviewer_note}</p>}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <p className="rounded-lg bg-slate-50 p-2 text-slate-600">چهار رقم پایانی کد ملی: <b className="text-slate-900">{item.national_id_last4 ?? '—'}</b></p>
              <p className="rounded-lg bg-slate-50 p-2 text-slate-600">زمان ارسال: <b className="text-slate-900">{dateTime(item.submitted_at)}</b></p>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {item.evidence.map(evidence => {
                const Icon = evidence.evidence_kind === 'face_video' ? FileVideo2 : FileImage;
                const key = item.id + ':' + evidence.evidence_kind;
                return (
                  <button key={key} type="button" disabled={busy === key} onClick={() => void openFile(item.id, evidence.evidence_kind)} className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 text-right text-xs font-bold text-slate-700 hover:border-sky-300 disabled:opacity-50">
                    <Icon size={18} className="shrink-0 text-sky-800"/>
                    <span className="min-w-0 flex-1">{evidenceLabels[evidence.evidence_kind]}<small className="mt-1 block font-normal text-slate-500">{number(Math.round(evidence.size_bytes / 1024))} کیلوبایت</small></span>
                    {busy === key ? <Clock3 size={15}/> : <FileCheck2 size={15}/>}
                  </button>
                );
              })}
            </div>
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900"><AlertTriangle size={15} className="mt-0.5 shrink-0"/>ویدیو صرفاً برای بررسی انسانی است و به‌تنهایی اثبات liveness خودکار محسوب نمی‌شود.</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button type="button" disabled={!!busy} onClick={() => void reviewIdentity(item, 'verified')} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-black text-white disabled:opacity-50"><Check size={15}/> تأیید هویت</button>
              <button type="button" disabled={!!busy} onClick={() => void reviewIdentity(item, 'needs_correction')} className="flex items-center justify-center gap-2 rounded-xl bg-amber-100 px-3 py-2.5 text-xs font-black text-amber-900 disabled:opacity-50"><RefreshCw size={15}/> درخواست اصلاح</button>
              <button type="button" disabled={!!busy} onClick={() => void reviewIdentity(item, 'rejected')} className="flex items-center justify-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-black text-rose-800 disabled:opacity-50"><X size={15}/> رد پرونده</button>
            </div>
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2"><Check size={18} className="text-sky-800"/><h2 className="font-black text-slate-900">درخواست‌های نقش صاحب کالا</h2></div>
        {roleRequests.length === 0 && !loading && <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">درخواست نقش در انتظار تصمیم وجود ندارد.</p>}
        {roleRequests.map(item => (
          <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="min-w-0"><b className="block text-sm text-slate-900">درخواست {item.id.slice(0, 8)}</b><span className="mt-1 block text-xs text-slate-500">کاربر: {item.user_id}</span><span className="mt-1 block text-xs text-slate-500">زمان درخواست: {dateTime(item.requested_at)}</span></div>
            <div className="flex flex-col items-end gap-2">
              {item.decision_note && <p className="max-w-sm rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs leading-5 text-amber-900">یادداشت داخلی: {item.decision_note}</p>}
              <div className="flex gap-2">
              <button type="button" disabled={!!busy} onClick={() => void decideRole(item, 'approved')} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-black text-white disabled:opacity-50">تأیید نقش</button>
              <button type="button" disabled={!!busy} onClick={() => void decideRole(item, 'rejected')} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-black text-rose-800 disabled:opacity-50">رد درخواست</button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </section>
  );
}
