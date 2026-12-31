import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock3, FileCheck2, FileVideo2, IdCard, Loader2, LogOut, RefreshCw, ShieldCheck, UploadCloud } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  createShipperIdentitySubmission,
  getShipperOnboardingStatus,
  requestShipperRole,
  submitShipperIdentitySubmission,
  uploadShipperEvidence,
  type ShipperIdentityStatus,
} from '@/lib/shipperOnboarding';
import CargoAdsOwnerApp from '@/pages/owner/CargoAdsOwnerApp';
import { normalizeIranianDigits } from '@/lib/iranNationalId';

type EvidenceFiles = {
  national_id_front: File | null;
  national_id_back: File | null;
  face_video: File | null;
};

const emptyFiles: EvidenceFiles = {
  national_id_front: null,
  national_id_back: null,
  face_video: null,
};

const evidenceFields: Array<{
  key: keyof EvidenceFiles;
  title: string;
  description: string;
  accept: string;
  maxBytes: number;
  icon: typeof IdCard;
}> = [
  {
    key: 'national_id_front',
    title: 'روی کارت ملی',
    description: 'تصویر واضح و خوانا از روی کارت ملی',
    accept: 'image/jpeg,image/png,image/webp',
    maxBytes: 10 * 1024 * 1024,
    icon: IdCard,
  },
  {
    key: 'national_id_back',
    title: 'پشت کارت ملی',
    description: 'تصویر واضح و خوانا از پشت کارت ملی',
    accept: 'image/jpeg,image/png,image/webp',
    maxBytes: 10 * 1024 * 1024,
    icon: IdCard,
  },
  {
    key: 'face_video',
    title: 'ویدیوی زنده چهره همراه کارت ملی',
    description: 'ویدیوی کوتاه که چهره و کارت ملی را به‌صورت هم‌زمان و واضح نشان دهد',
    accept: 'video/mp4,video/webm',
    maxBytes: 50 * 1024 * 1024,
    icon: FileVideo2,
  },
];

function extension(file: File): string {
  const fromName = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'webp', 'mp4', 'webm'].includes(fromName)) return fromName;
  const byMime: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
  };
  return byMime[file.type] ?? '';
}

function statusLabel(status: string | undefined): string {
  const labels: Record<string, string> = {
    draft: 'پیش‌نویس',
    pending: 'در انتظار بررسی',
    needs_correction: 'نیازمند اصلاح مدارک',
    verified: 'احراز هویت تأیید شده',
    rejected: 'رد شده',
    approved: 'نقش صاحب کالا تأیید شده',
    rejected_role: 'درخواست نقش رد شده',
    cancelled: 'لغو شده',
  };
  return status ? labels[status] ?? status : 'ثبت نشده';
}

function StatusPill({ status }: { status: string }) {
  const success = status === 'verified' || status === 'approved';
  const waiting = status === 'pending';
  return (
    <span className={
      success
        ? 'rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-800'
        : waiting
          ? 'rounded-full bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800'
          : 'rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700'
    }>{statusLabel(status)}</span>
  );
}

export default function ShipperOnboardingApp() {
  const { profile, roles, signOut, refreshProfile, isDemoMode } = useAuth();
  const [status, setStatus] = useState<ShipperIdentityStatus | null>(null);
  const [files, setFiles] = useState<EvidenceFiles>(emptyFiles);
  const [nationalId, setNationalId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [isCargoApp, setIsCargoApp] = useState(false);

  const loadStatus = useCallback(async () => {
    if (isDemoMode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const result = await getShipperOnboardingStatus();
      setStatus(result);
      const verified = result.submission?.status === 'verified';
      const hasRole = roles.includes('shipper');
      if (verified && hasRole) setIsCargoApp(true);
      else setIsCargoApp(false);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'دریافت وضعیت احراز هویت انجام نشد.');
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, roles]);

  useEffect(() => { void loadStatus(); }, [loadStatus]);

  const updateFile = (key: keyof EvidenceFiles, file: File | null, maxBytes: number) => {
    if (file && file.size > maxBytes) {
      setNotice(key === 'face_video'
        ? 'حجم ویدیو نباید بیشتر از ۵۰ مگابایت باشد.'
        : 'حجم هر تصویر نباید بیشتر از ۱۰ مگابایت باشد.');
      return;
    }
    if (file && !extension(file)) {
      setNotice('فرمت فایل انتخاب‌شده پشتیبانی نمی‌شود.');
      return;
    }
    setFiles(current => ({ ...current, [key]: file }));
    setNotice('');
  };

  const submit = async () => {
    if (busy) return;
    const missing = evidenceFields.filter(field => !files[field.key]);
    if (missing.length) {
      setNotice('هر سه مدرک روی کارت ملی، پشت کارت ملی و ویدیوی چهره را انتخاب کنید.');
      return;
    }
    const cleanNationalId = nationalId.replace(/\s+/g, '');
    if (!/^\d{10}$/.test(cleanNationalId)) {
      setNotice('کد ملی باید دقیقاً ۱۰ رقم باشد.');
      return;
    }

    setBusy(true);
    setNotice('');
    try {
      const created = await createShipperIdentitySubmission({
        national_id_front: extension(files.national_id_front!),
        national_id_back: extension(files.national_id_back!),
        face_video: extension(files.face_video!),
      });
      for (const field of evidenceFields) {
        const file = files[field.key];
        if (!file) throw new Error('مدرک ناقص است.');
        const path = created.upload_paths[field.key];
        if (!path) throw new Error('مسیر امن بارگذاری مدرک دریافت نشد.');
        await uploadShipperEvidence(path, file);
      }
      await submitShipperIdentitySubmission(created.submission_id, cleanNationalId);
      setFiles(emptyFiles);
      setNationalId('');
      setNotice('مدارک با موفقیت ارسال شد و پس از بررسی انسانی نتیجه اعلام می‌شود.');
      await loadStatus();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'ارسال مدارک انجام نشد.');
    } finally {
      setBusy(false);
    }
  };

  const sendRoleRequest = async () => {
    if (busy) return;
    setBusy(true);
    setNotice('');
    try {
      await requestShipperRole();
      setNotice('درخواست نقش صاحب کالا ثبت شد. فعال‌سازی فقط پس از تأیید احراز هویت و بررسی مدیریت انجام می‌شود.');
      await loadStatus();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'ثبت درخواست نقش انجام نشد.');
    } finally {
      setBusy(false);
    }
  };

  const refreshRole = async () => {
    setBusy(true);
    try {
      await refreshProfile();
      await loadStatus();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'به‌روزرسانی نقش انجام نشد.');
    } finally {
      setBusy(false);
    }
  };

  if (isCargoApp) return <CargoAdsOwnerApp />;

  if (loading) {
    return <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 text-slate-700">در حال دریافت وضعیت احراز هویت صاحب کالا...</main>;
  }

  if (isDemoMode) {
    return (
      <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 px-4 py-8">
        <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <ShieldCheck size={40} className="mx-auto text-slate-400"/>
          <h1 className="mt-4 text-xl font-black text-slate-900">احراز هویت واقعی در حالت نمایشی فعال نیست</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">این فرایند فقط با نشست معتبر Supabase و ذخیره‌سازی خصوصی مدارک اجرا می‌شود. حساب نمایشی نمی‌تواند احراز هویت یا نقش صاحب کالا را تأیید کند.</p>
          <button type="button" onClick={() => void signOut()} className="mt-5 rounded-xl bg-slate-900 px-5 py-3 font-bold text-white">خروج از حساب</button>
        </section>
      </main>
    );
  }

  const submission = status?.submission;
  const roleRequest = status?.role_request;
  const kycVerified = submission?.status === 'verified';
  const roleActive = roles.includes('shipper') || status?.active_roles.includes('shipper') === true;
  const canRequestRole = kycVerified && !roleActive && roleRequest?.status !== 'pending';

  return (
    <main dir="rtl" className="min-h-[100dvh] bg-slate-50 pb-10 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <div className="min-w-0">
            <b className="block truncate text-sm text-slate-900">ورود صاحب کالا به لوجیران</b>
            <span className="block truncate text-xs text-slate-500">{profile?.full_name || profile?.phone || 'حساب کاربری'}</span>
          </div>
          <button type="button" onClick={() => void signOut()} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600"><LogOut size={16}/> خروج</button>
        </div>
      </header>

      <div className="mx-auto max-w-2xl space-y-4 px-4 py-5">
        {notice && <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold leading-6 text-sky-900">{notice}</div>}

        <section className="rounded-3xl bg-gradient-to-l from-sky-950 to-sky-800 p-5 text-white">
          <p className="text-xs font-bold text-sky-200">تکمیل دسترسی صاحب کالا</p>
          <h1 className="mt-2 text-2xl font-black">احراز هویت و درخواست نقش</h1>
          <p className="mt-3 text-sm leading-7 text-sky-100">برای انتشار آگهی، ابتدا باید هویت صاحب کالا با سه مدرک مشخص بررسی شود. پس از تأیید انسانی، درخواست نقش صاحب کالا ثبت و توسط مدیریت بررسی می‌شود.</p>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-black text-slate-900">وضعیت احراز هویت</h2>
            <StatusPill status={submission?.status ?? 'not_submitted'}/>
          </div>
          {submission?.status === 'pending' && (
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900"><Clock3 className="mt-0.5 shrink-0"/>مدارک دریافت شده‌اند و در صف بررسی انسانی قرار دارند. لطفاً تا اعلام نتیجه منتظر بمانید.</div>
          )}
          {submission?.status === 'needs_correction' && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">مدارک نیازمند اصلاح هستند. لطفاً تصاویر واضح و معتبر و ویدیوی موردنیاز را دوباره بارگذاری کنید.</p>
          )}
          {submission?.status === 'verified' && (
            <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-900"><CheckCircle2 className="mt-0.5 shrink-0"/>احراز هویت تأیید شده است. مرحله بعد ثبت درخواست نقش صاحب کالا است.</div>
          )}
          {submission?.status === 'rejected' && (
            <p className="rounded-xl bg-rose-50 p-3 text-sm leading-6 text-rose-800">پرونده قبلی رد شده است. در صورت امکان، پرونده جدید و مدارک صحیح ارسال کنید.</p>
          )}
          {(!submission || submission.status === 'draft' || submission.status === 'needs_correction' || submission.status === 'rejected') && (
            <>
              <div className="space-y-3">
                {evidenceFields.map(field => {
                  const Icon = field.icon;
                  const file = files[field.key];
                  return (
                    <label key={field.key} className="block cursor-pointer rounded-xl border border-slate-200 p-3 transition hover:border-sky-300">
                      <span className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-800"><Icon size={20}/></span>
                        <span className="min-w-0 flex-1">
                          <b className="block text-sm text-slate-900">{field.title}</b>
                          <small className="mt-1 block text-xs leading-5 text-slate-500">{field.description}</small>
                        </span>
                        <UploadCloud size={19} className="shrink-0 text-slate-400"/>
                      </span>
                      <input
                        className="mt-3 block w-full text-xs text-slate-600 file:ml-3 file:rounded-lg file:border-0 file:bg-sky-50 file:px-3 file:py-2 file:font-bold file:text-sky-900"
                        type="file"
                        accept={field.accept}
                        onChange={event => updateFile(field.key, event.target.files?.[0] ?? null, field.maxBytes)}
                      />
                      {file && <span className="mt-2 block truncate text-xs font-bold text-emerald-700">{file.name}</span>}
                    </label>
                  );
                })}
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">کد ملی</label>
                <input
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={10}
                  value={nationalId}
                  onChange={event => setNationalId(normalizeIranianDigits(event.target.value).replace(/\D/g, '').slice(0,10))}
                  placeholder="۱۰ رقم کد ملی"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-left text-base tracking-widest outline-none focus:border-sky-700 focus:ring-4 focus:ring-sky-100"
                />
                <p className="mt-2 text-xs leading-5 text-slate-500">کد ملی خام در پایگاه داده ذخیره نمی‌شود؛ فقط اثر انگشت HMAC و چهار رقم پایانی نگهداری می‌شود.</p>
              </div>
              <button type="button" disabled={busy} onClick={() => void submit()} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-900 px-4 py-3 font-black text-white disabled:opacity-60">
                {busy ? <Loader2 className="animate-spin" size={18}/> : <FileCheck2 size={18}/>}
                {busy ? 'در حال ارسال امن مدارک...' : 'ارسال مدارک برای بررسی'}
              </button>
            </>
          )}
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-black text-slate-900">درخواست نقش صاحب کالا</h2>
            <StatusPill status={roleRequest?.status ?? 'not_submitted'}/>
          </div>
          {!kycVerified && <p className="text-sm leading-6 text-slate-600">ثبت درخواست نقش می‌تواند پس از تأیید کامل احراز هویت انجام شود. مدیریت بدون KYC تأییدشده نمی‌تواند نقش را فعال کند.</p>}
          {roleRequest?.status === 'pending' && <p className="rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">درخواست نقش ثبت شده و منتظر تصمیم مدیریت است.</p>}
          {roleRequest?.status === 'rejected' && <p className="rounded-xl bg-rose-50 p-3 text-sm leading-6 text-rose-800">درخواست قبلی رد شده است. در صورت رفع مورد اعلام‌شده، می‌توانید دوباره درخواست دهید.</p>}
          {roleActive && <p className="rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-900">نقش صاحب کالا فعال است.</p>}
          {canRequestRole && (
            <button type="button" disabled={busy} onClick={() => void sendRoleRequest()} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-black text-white disabled:opacity-60">
              {busy ? <Loader2 className="animate-spin" size={18}/> : <ShieldCheck size={18}/>}
              ثبت درخواست نقش صاحب کالا
            </button>
          )}
          {roleRequest?.status === 'approved' && !roleActive && (
            <button type="button" disabled={busy} onClick={() => void refreshRole()} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 font-black text-emerald-900 disabled:opacity-60">
              <RefreshCw size={18}/> بررسی دوباره دسترسی فعال‌شده
            </button>
          )}
        </section>

        <p className="px-2 text-xs leading-6 text-slate-500">ویدیوی ارسالی فقط برای بازبینی انسانی است و به‌تنهایی به‌معنای تشخیص خودکار زنده‌بودن چهره نیست. مدارک در فضای خصوصی نگهداری می‌شوند و دسترسی بازبین از مسیر مجاز مدیریتی کنترل می‌شود.</p>
        <button type="button" onClick={() => void loadStatus()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600"><RefreshCw size={16}/> تازه‌سازی وضعیت</button>
      </div>
    </main>
  );
}
