import { supabase } from '@/lib/supabase';

export type IdentityVerificationRole = 'driver' | 'shipper';
export type IdentityVerificationDecision = 'verified' | 'needs_correction' | 'rejected';

export interface IdentityVerificationQueueItem {
  id: string;
  user_id: string;
  user_role: IdentityVerificationRole;
  status: 'pending' | 'needs_correction';
  national_id_last4: string | null;
  submitted_at: string;
  reviewer_note: string | null;
  profile: { id: string; full_name: string | null; city: string | null } | null;
}

type IdentityFunctionBody = Record<string, unknown> | FormData;

async function invokeIdentityFunction<T>(body: IdentityFunctionBody): Promise<T> {
  const { data, error } = await supabase.functions.invoke('identity-verification', { body });
  if (error) {
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      const payload = await context.clone().json().catch(() => null) as { error?: string } | null;
      throw new Error(payload?.error || error.message || 'عملیات احراز هویت انجام نشد.');
    }
    throw new Error(error.message || 'ارتباط با سرویس احراز هویت برقرار نشد.');
  }
  if (!data || typeof data !== 'object') throw new Error('پاسخ سرویس احراز هویت معتبر نیست.');
  return data as T;
}

export async function submitIdentityVerification(input: {
  role: IdentityVerificationRole;
  nationalId: string;
  identityDocument: File;
  facePhoto: File;
}) {
  const form = new FormData();
  form.set('role', input.role);
  form.set('national_id', input.nationalId);
  form.set('identity_document', input.identityDocument);
  form.set('face_photo', input.facePhoto);
  return invokeIdentityFunction<{ ok: true; submission_id: string; status: 'pending' }>(form, true);
}

export async function fetchIdentityVerificationQueue() {
  const result = await invokeIdentityFunction<{ ok: true; submissions: IdentityVerificationQueueItem[] }>({
    action: 'review_queue',
  });
  return result.submissions;
}

export async function createIdentityVerificationFileUrl(
  submissionId: string,
  fileKind: 'identity_document' | 'face_photo',
) {
  return invokeIdentityFunction<{ ok: true; signed_url: string; expires_in: number }>({
    action: 'signed_file',
    submission_id: submissionId,
    file_kind: fileKind,
  });
}

export async function reviewIdentityVerification(input: {
  submissionId: string;
  status: IdentityVerificationDecision;
  reviewerNote?: string;
}) {
  return invokeIdentityFunction<{ ok: true; submission_id: string; status: IdentityVerificationDecision }>({
    action: 'review',
    submission_id: input.submissionId,
    status: input.status,
    reviewer_note: input.reviewerNote ?? null,
  });
}
