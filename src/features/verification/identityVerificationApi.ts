import { supabase } from '@/lib/supabase';

export type IdentityVerificationRole = 'driver' | 'shipper';
export type IdentityVerificationDecision = 'verified' | 'needs_correction' | 'rejected';

export interface IdentityVerificationSla {
  id: string;
  source_id: string;
  queued_at: string;
  state: 'open' | 'paused' | 'completed';
  sla_target_minutes: number;
  assigned_to: string | null;
  paused_at: string | null;
  pause_reason: string | null;
  due_at: string;
  remaining_seconds: number | null;
  snapshot_at: number;
}

export interface IdentityVerificationQueueItem {
  id: string;
  user_id: string;
  user_role: IdentityVerificationRole;
  status: 'pending' | 'needs_correction';
  national_id_last4: string | null;
  submitted_at: string;
  reviewer_note: string | null;
  profile: { id: string; full_name: string | null; city: string | null } | null;
  sla: IdentityVerificationSla;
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
  return invokeIdentityFunction<{ ok: true; submission_id: string; status: 'pending' }>(form);
}

export async function fetchIdentityVerificationQueueSummary(): Promise<number> {
  const result = await invokeIdentityFunction<{ ok: true; count: number }>({
    action: 'review_queue_summary',
  });
  if (!Number.isInteger(result.count) || result.count < 0) {
    throw new Error('پاسخ شمارنده صف احراز هویت معتبر نیست.');
  }
  return result.count;
}

export async function fetchIdentityVerificationQueue(): Promise<IdentityVerificationQueueItem[]> {
  const result = await invokeIdentityFunction<{ ok: true; submissions: Omit<IdentityVerificationQueueItem, 'sla'>[] }>({
    action: 'review_queue',
  });
  const submissions = result.submissions ?? [];
  if (submissions.length === 0) return [];

  // The Edge Function verifies the administrator before returning submissions.
  // SLA deadlines and pause accounting are read separately from the server-owned view.
  const { data: slaRows, error: slaError } = await supabase
    .from('admin_action_item_sla')
    .select('id,source_id,queued_at,state,sla_target_minutes,assigned_to,paused_at,pause_reason,due_at,remaining_seconds')
    .eq('source_type', 'identity_verification')
    .in('source_id', submissions.map(item => item.id));

  if (slaError) throw new Error('دریافت زمان‌بندی سروری صف احراز هویت انجام نشد: ' + slaError.message);

  const snapshotAt = Date.now();
  const slaBySourceId = new Map((slaRows ?? []).map(row => [row.source_id, row]));
  return submissions.map(item => {
    const sla = slaBySourceId.get(item.id);
    if (!sla) throw new Error('برای یکی از پرونده‌های باز، رکورد SLA سروری پیدا نشد. صف را دوباره تازه‌سازی کنید.');
    return {
      ...item,
      sla: {
        ...sla,
        state: sla.state as IdentityVerificationSla['state'],
        remaining_seconds: sla.remaining_seconds === null ? null : Number(sla.remaining_seconds),
        snapshot_at: snapshotAt,
      },
    };
  });
}

export async function getCurrentAdminUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('نشست مدیر معتبر نیست؛ دوباره وارد شوید.');
  return data.user.id;
}

export async function assignIdentityActionItemToCurrentAdmin(actionItemId: string) {
  const adminUserId = await getCurrentAdminUserId();
  const { error } = await supabase.rpc('admin_assign_action_item', {
    p_action_item_id: actionItemId,
    p_assignee_id: adminUserId,
    p_reason: 'ارجاع از صف احراز هویت پنل مدیریت',
  });
  if (error) throw new Error(error.message || 'ارجاع پرونده به مدیر انجام نشد.');
}

export async function pauseIdentityActionItem(actionItemId: string, reason: string) {
  const { error } = await supabase.rpc('admin_pause_action_item', {
    p_action_item_id: actionItemId,
    p_reason: reason.trim(),
  });
  if (error) throw new Error(error.message || 'توقف SLA انجام نشد.');
}

export async function resumeIdentityActionItem(actionItemId: string) {
  const { error } = await supabase.rpc('admin_resume_action_item', {
    p_action_item_id: actionItemId,
    p_reason: null,
  });
  if (error) throw new Error(error.message || 'ادامه SLA انجام نشد.');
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
