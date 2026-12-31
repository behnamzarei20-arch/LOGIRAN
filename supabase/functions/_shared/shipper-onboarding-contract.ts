export type OwnerSubmissionStatus = {
  id: string;
  status: string;
  national_id_last4: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
};

export type OwnerRoleRequestStatus = {
  id: string;
  status: string;
  requested_at: string;
  decided_at: string | null;
};

/**
 * Explicit allow-list projections for owner-facing responses.
 * Internal reviewer/decision notes must never cross this boundary.
 */
export function projectOwnerSubmission(
  value: Record<string, unknown> | null,
): OwnerSubmissionStatus | null {
  if (!value) return null;
  return {
    id: String(value.id),
    status: String(value.status),
    national_id_last4: typeof value.national_id_last4 === "string" ? value.national_id_last4 : null,
    submitted_at: typeof value.submitted_at === "string" ? value.submitted_at : null,
    reviewed_at: typeof value.reviewed_at === "string" ? value.reviewed_at : null,
  };
}

export function projectOwnerRoleRequest(
  value: Record<string, unknown> | null,
): OwnerRoleRequestStatus | null {
  if (!value) return null;
  return {
    id: String(value.id),
    status: String(value.status),
    requested_at: String(value.requested_at),
    decided_at: typeof value.decided_at === "string" ? value.decided_at : null,
  };
}
