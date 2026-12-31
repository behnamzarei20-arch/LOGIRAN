import { supabase } from '@/lib/supabase';

export type ShipperIdentityStatus = {
  submission: {
    id: string;
    status: 'draft' | 'pending' | 'needs_correction' | 'verified' | 'rejected';
    national_id_last4: string | null;
    submitted_at: string | null;
    reviewed_at: string | null;
    reviewer_note: string | null;
  } | null;
  evidence_kinds: string[];
  role_request: {
    id: string;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    requested_at: string;
    decided_at: string | null;
    decision_note: string | null;
  } | null;
  active_roles: string[];
};

type OnboardingResponse<T> = { ok: true } & T;

const messages: Record<string, string> = {
  AUTHENTICATION_REQUIRED: 'برای ادامه ابتدا وارد حساب خود شوید.',
  ACTIVE_ACCOUNT_REQUIRED: 'وضعیت حساب اجازه ادامه این فرایند را نمی‌دهد.',
  SHIPPER_IDENTITY_EVIDENCE_INCOMPLETE: 'هر سه مدرک لازم را بارگذاری کنید.',
  NATIONAL_ID_INVALID: 'کد ملی واردشده معتبر نیست.',
  IDENTITY_FINGERPRINT_SECRET_NOT_CONFIGURED: 'سرویس امن ثبت احراز هویت هنوز پیکربندی نشده است.',
  IDENTITY_PERMISSION_REQUIRED: 'حساب شما مجوز بررسی مدارک را ندارد.',
  SHIPPER_IDENTITY_VERIFICATION_REQUIRED: 'ابتدا باید احراز هویت صاحب کالا تأیید شود.',
  SHIPPER_IDENTITY_NOT_FOUND: 'پرونده احراز هویت پیدا نشد.',
  SHIPPER_ROLE_REQUEST_NOT_PENDING: 'این درخواست قبلاً تعیین تکلیف شده است.',
  IDENTITY_FILE_NOT_FOUND: 'فایل مدرک پیدا نشد.',
};

function idempotencyKey(): string {
  if (!globalThis.crypto?.randomUUID) throw new Error('شناسه امن درخواست در این دستگاه در دسترس نیست.');
  return globalThis.crypto.randomUUID();
}

async function invoke<T>(body: Record<string, unknown>, key?: string): Promise<OnboardingResponse<T>> {
  const { data, error } = await supabase.functions.invoke('shipper-onboarding', {
    body,
    headers: key ? { 'Idempotency-Key': key } : undefined,
  });
  if (error) {
    let code = error.message || 'ارتباط با سرویس احراز هویت برقرار نشد.';
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      try {
        const payload = await context.clone().json() as { error?: unknown };
        if (typeof payload.error === 'string') code = payload.error;
      } catch {
        // Keep the SDK error if the response isn't JSON.
      }
    }
    throw new Error(messages[code] || code);
  }
  if (!data || typeof data !== 'object' || data.ok !== true) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'پاسخ سرویس احراز هویت معتبر نیست.');
  }
  return data as OnboardingResponse<T>;
}

export function getShipperOnboardingStatus() {
  return invoke<ShipperIdentityStatus>({ action: 'status' });
}

export function createShipperIdentitySubmission(extensions: Record<string, string>) {
  return invoke<{ submission_id: string; upload_paths: Record<string, string> }>(
    { action: 'create_submission', file_extensions: extensions },
    idempotencyKey(),
  );
}

export function submitShipperIdentitySubmission(submissionId: string, nationalId: string) {
  return invoke<{ submission_id: string; duplicate?: boolean }>(
    { action: 'submit_submission', submission_id: submissionId, national_id: nationalId },
  );
}

export function requestShipperRole() {
  return invoke<{ request_id: string }>({ action: 'request_role' }, idempotencyKey());
}

export async function uploadShipperEvidence(path: string, file: File) {
  const { error } = await supabase.storage.from('shipper-identity-evidence').upload(path, file, {
    contentType: file.type,
    upsert: true,
    cacheControl: '60',
  });
  if (error) throw new Error(error.message || 'بارگذاری مدرک انجام نشد.');
}
