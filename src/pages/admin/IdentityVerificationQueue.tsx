import { useCallback, useEffect, useState } from 'react';
import { SlaAgeIndicator } from '@/features/admin/SlaAgeIndicator';
import { sortBySlaUrgency } from '@/features/admin/workflowSla';
import { CheckCircle2, Eye, FileCheck2, Image, LoaderCircle, RefreshCw, XCircle } from 'lucide-react';
import {
  createIdentityVerificationFileUrl,
  fetchIdentityVerificationQueue,
  reviewIdentityVerification,
  type IdentityVerificationQueueItem,
  type IdentityVerificationDecision,
} from '@/features/verification/identityVerificationApi';

const fa = (value: string | number) => String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
const statusLabel = (status: string) => status === 'pending' ? 'در انتظار بررسی' : 'نیازمند اصلاح';

export function IdentityVerificationQueue() {
  const [items, setItems] = useState<IdentityVerificationQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(async () => {
    setLoading(true);
    setMessage('');
    try {
      const queue = await fetchIdentityVerificationQueue();
      setItems(sortBySlaUrgency(queue, item => item.submitted_at));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'دریافت صف احراز هویت انجام نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const openFile = async (item: IdentityVerificationQueueItem, fileKind: 'identity_document' | 'face_photo') => {
    setBusyId(item.id);
    setMessage('');
    const previewWindow = window.open('about:blank', '_blank');
    try {
      const result = await createIdentityVerificationFileUrl(item.id, fileKind);
      if (previewWindow) previewWindow.location.href = result.signed_url;
      else setMessage('مرورگر بازشدن پنجره جدید را مسدود کرد؛ دوباره روی مشاهده فایل بزنید.');
    } catch (error) {
      previewWindow?.close();
      setMessage(error instanceof Error ? error.message : 'دریافت فایل انجام نشد.');
    } finally {
      setBusyId('');
    }
  };

  const decide = async (item: IdentityVerificationQueueItem, status: IdentityVerificationDecision) => {
    setBusyId(item.id);
    setMessage('');
    try {
      await reviewIdentityVerification({
        submissionId: item.id,
        status,
        reviewerNote: noteById[item.id] ?? '',
      });
      setItems(current => status === 'needs_correction'
        ? current.map(row => row.id === item.id ? { ...row, status: 'needs_correction' } : row)
        : current.filter(row => row.id !== item.id));
      setMessage(status === 'verified' ? 'هویت تأیید شد.' : status === 'rejected' ? 'درخواست رد شد.' : 'اصلاح مدارک درخواست شد.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'ثبت تصمیم مدیر انجام نشد.');
    } finally {
      setBusyId('');
    }
  };

  return <section dir="rtl" className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-black text-slate-900">صف بررسی احراز هویت</h2>
        <p className="mt-1 text-sm text-slate-500">پرونده‌ها از سرور دریافت می‌شوند؛ تصاویر فقط با لینک خصوصی ۶۰ ثانیه‌ای قابل مشاهده‌اند.</p>
      </div>
      <button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 disabled:opacity-50">
        <RefreshCw size={16} className={loading ? 'animate-spin' : ''}/> تازه‌سازی صف
      </button>
    </div>

    {message && <p role="status" className="rounded-xl border border-slate-200 bg-white p-3 text-sm font-bold text-slate-700">{message}</p>}
    {loading ? <div className="flex items-center justify-center gap-2 rounded-2xl bg-white p-10 text-slate-500"><LoaderCircle className="animate-spin"/>در حال دریافت پرونده‌ها...</div>
      : items.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><FileCheck2 className="mx-auto h-9 w-9 text-slate-400"/><p className="mt-3 font-bold text-slate-700">پرونده‌ای در صف بررسی نیست.</p></div>
      : <div className="space-y-3">{sortBySlaUrgency(items, item => item.submitted_at, now).map(item => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-black text-slate-900">{item.profile?.full_name || 'نام ثبت نشده'}</h3>
            <p className="mt-1 text-xs text-slate-500">{item.user_role === 'driver' ? 'راننده' : 'صاحب کالا'} · {item.profile?.city || 'شهر ثبت نشده'} · شناسه {item.user_id.slice(0, 8)}</p>
            <p className="mt-1 text-xs text-slate-500">چهار رقم پایانی کد ملی: {item.national_id_last4 ? fa(item.national_id_last4) : '—'} · {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.submitted_at))}</p>
            <div className="mt-3"><SlaAgeIndicator createdAt={item.submitted_at} now={now}/></div>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{statusLabel(item.status)}</span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button type="button" disabled={busyId === item.id} onClick={() => void openFile(item, 'identity_document')} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-700 disabled:opacity-50"><Eye size={16}/>مشاهده مدرک شناسایی</button>
          <button type="button" disabled={busyId === item.id} onClick={() => void openFile(item, 'face_photo')} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-700 disabled:opacity-50"><Image size={16}/>مشاهده عکس چهره</button>
        </div>
        <label className="mt-4 block text-xs font-bold text-slate-600">یادداشت بازبین (اختیاری)</label>
        <textarea value={noteById[item.id] ?? item.reviewer_note ?? ''} onChange={event => setNoteById(current => ({ ...current, [item.id]: event.target.value }))} rows={2} maxLength={1000} className="mt-2 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-sky-600" placeholder="توضیح برای کاربر یا علت نیاز به اصلاح..."/>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={busyId === item.id} onClick={() => void decide(item, 'verified')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><CheckCircle2 size={16}/>تأیید هویت</button>
          <button type="button" disabled={busyId === item.id} onClick={() => void decide(item, 'needs_correction')} className="inline-flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-bold text-amber-900 disabled:opacity-50">درخواست اصلاح</button>
          <button type="button" disabled={busyId === item.id} onClick={() => void decide(item, 'rejected')} className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-800 disabled:opacity-50"><XCircle size={16}/>رد درخواست</button>
        </div>
      </article>)}</div>}
  </section>;
}
