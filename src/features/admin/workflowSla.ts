export type SlaBand = 'fresh' | 'attention' | 'high' | 'critical' | 'breached';

export type SlaMetrics = {
  elapsedMinutes: number;
  remainingMinutes: number;
  progress: number;
  band: SlaBand;
  breached: boolean;
};

export const IDENTITY_REVIEW_SLA_MINUTES = 120;

/**
 * Computes a presentation-only SLA snapshot.
 * The server remains the source of truth for deadlines and workflow transitions.
 */
export function getSlaMetrics(
  createdAt: string | number | Date,
  now: number = Date.now(),
  targetMinutes: number = IDENTITY_REVIEW_SLA_MINUTES,
): SlaMetrics {
  const createdAtMs = createdAt instanceof Date
    ? createdAt.getTime()
    : typeof createdAt === 'number'
      ? createdAt
      : Date.parse(createdAt);
  const safeTarget = Number.isFinite(targetMinutes) && targetMinutes > 0 ? targetMinutes : IDENTITY_REVIEW_SLA_MINUTES;
  const elapsedMinutes = Number.isFinite(createdAtMs)
    ? Math.max(0, Math.floor((now - createdAtMs) / 60_000))
    : 0;
  const progress = Math.min(1, elapsedMinutes / safeTarget);
  const breached = elapsedMinutes >= safeTarget;

  let band: SlaBand = 'fresh';
  if (breached) band = 'breached';
  else if (progress >= 0.75) band = 'critical';
  else if (progress >= 0.5) band = 'high';
  else if (progress >= 0.25) band = 'attention';

  return {
    elapsedMinutes,
    remainingMinutes: Math.max(0, safeTarget - elapsedMinutes),
    progress,
    band,
    breached,
  };
}

export function sortBySlaUrgency<T>(
  items: readonly T[],
  createdAtOf: (item: T) => string | number | Date,
  now: number = Date.now(),
  targetMinutes: number = IDENTITY_REVIEW_SLA_MINUTES,
): T[] {
  return [...items].sort((a, b) => {
    const aMetrics = getSlaMetrics(createdAtOf(a), now, targetMinutes);
    const bMetrics = getSlaMetrics(createdAtOf(b), now, targetMinutes);
    if (aMetrics.breached !== bMetrics.breached) return aMetrics.breached ? -1 : 1;
    if (aMetrics.progress !== bMetrics.progress) return bMetrics.progress - aMetrics.progress;
    return aMetrics.elapsedMinutes - bMetrics.elapsedMinutes;
  });
}
