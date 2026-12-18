import { useState } from 'react';
import { FileImage, ShieldCheck, UploadCloud } from 'lucide-react';
import { submitIdentityVerification, type IdentityVerificationRole } from '@/features/verification/identityVerificationApi';
import type { IdentityVerificationStatus } from '@/features/verification/verificationStatus';

type Props = {
  role: IdentityVerificationRole;
  status: IdentityVerificationStatus;
  onSubmitted: () => void;
};

export function IdentityVerificationForm({ role, status, onSubmitted }: Props) {
  const [nationalId, setNationalId] = useState('');
  const [identityDocument, setIdentityDocument] = useState<File | null>(null);
  const [facePhoto, setFacePhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async () => {
    if (!nationalId.trim() || !identityDocument || !facePhoto) {
      setMessage('کد ملی، تصویر مدرک شناسایی و عکس چهره را وارد کنید.');
      return;
    }
    setSubmitting(true);
    setMessage('');
    try {
      await submitIdentityVerification({ role, nationalId, identityDocument, facePhoto });
      setNationalId('');
      setIdentityDocument(null);
      setFacePhoto(null);
      onSubmitted();
      setMessage('مدارک با موفقیت ارسال شد و در صف بررسی قرار گرفت.');
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      const messages: Record<string, string> = {
        AUTHENTICATION_REQUIRED: 'نشست ورود معتبر نیست؛ دوباره وارد حساب شوید.',
        ACTIVE_ROLE_REQUIRED: 'نقش فعال این حساب برای ارسال مدارک تأیید نشد.',
        NATIONAL_ID_INVALID: 'کد ملی واردشده معتبر نیست.',
        FILE_SIZE_INVALID: 'حجم هر فایل باید حداکثر ۸ مگابایت باشد.',
        FILE_TYPE_NOT_ALLOWED: 'نوع فایل انتخابی پشتیبانی نمی‌شود.',
        IDENTITY_SUBMISSION_ALREADY_PENDING: 'در حال حاضر یک درخواست در انتظار بررسی دارید.',
        IDENTITY_FINGERPRINT_SERVICE_UNAVAILABLE: 'سرویس امن اعتبارسنجی موقتاً در دسترس نیست.',
      };
      setMessage(messages[code] || 'ارسال مدارک انجام نشد. کمی بعد دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return <section className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
    <div className="flex items-center gap-2">
      <ShieldCheck className="h-5 w-5 text-primary-600" />
      <h3 className="font-black text-gray-900">ارسال مدارک احراز هویت</h3>
    </div>
    {status === 'verified' ? (
      <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-800">هویت شما تأیید شده است؛ نیازی به ارسال مجدد مدارک نیست.</p>
    ) : status === 'pending' ? (
      <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm font-bold text-amber-800">مدارک شما دریافت شده و در صف بررسی مدیر قرار دارد.</p>
    ) : <>
      <p className="mt-2 text-xs leading-6 text-gray-500">کد ملی و دو تصویر برای بررسی ارسال می‌شود. فایل‌ها در فضای خصوصی ذخیره می‌شوند و لینک عمومی ندارند. فرمت مجاز: JPG، PNG، WebP و PDF برای مدرک؛ حداکثر ۸ مگابایت برای هر فایل.</p>
      <label className="mt-4 block text-sm font-bold text-gray-700" htmlFor={`identity-national-id-${role}`}>کد ملی</label>
      <input id={`identity-national-id-${role}`} value={nationalId} onChange={event => setNationalId(event.target.value)} inputMode="numeric" autoComplete="off" maxLength={10} placeholder="۱۰ رقم کد ملی" className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-left" dir="ltr" />
      <label className="mt-4 block text-sm font-bold text-gray-700" htmlFor={`identity-document-${role}`}>تصویر کارت ملی یا مدرک شناسایی</label>
      <div className="mt-2 flex items-center gap-3 rounded-xl border border-dashed border-gray-300 p-3">
        <FileImage className="h-6 w-6 shrink-0 text-gray-500" />
        <input id={`identity-document-${role}`} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={event => setIdentityDocument(event.target.files?.[0] ?? null)} className="min-w-0 flex-1 text-xs" />
      </div>
      <label className="mt-4 block text-sm font-bold text-gray-700" htmlFor={`identity-face-${role}`}>عکس چهره</label>
      <div className="mt-2 flex items-center gap-3 rounded-xl border border-dashed border-gray-300 p-3">
        <FileImage className="h-6 w-6 shrink-0 text-gray-500" />
        <input id={`identity-face-${role}`} type="file" accept="image/jpeg,image/png,image/webp" capture="user" onChange={event => setFacePhoto(event.target.files?.[0] ?? null)} className="min-w-0 flex-1 text-xs" />
      </div>
      <button type="button" disabled={submitting} onClick={() => void submit()} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 font-black text-white disabled:opacity-50">
        <UploadCloud className="h-5 w-5" />{submitting ? 'در حال ارسال امن مدارک...' : 'ارسال مدارک برای بررسی'}
      </button>
    </>}
    {message && <p role="status" className="mt-3 rounded-lg bg-slate-50 p-3 text-sm font-bold text-slate-700">{message}</p>}
  </section>;
}
