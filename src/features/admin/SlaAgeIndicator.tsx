import { Clock3 } from 'lucide-react';
import type { IdentityVerificationSla } from '@/features/verification/identityVerificationApi';

type Props = {
  sla: IdentityVerificationSla;
  now: number;
};

type SlaBand = 'fresh' | 'attention' | 'high' | 'critical' | 'breached';

const bandStyles: Record<SlaBand, { container: string; dot: string; label: string }> = {
  fresh: {
    container: 'border-amber-100 bg-amber-50 text-amber-900',
    dot: 'bg-amber-300',
    label: 'در زمان مجاز',
  },
  attention: {
    container: 'border-orange-200 bg-orange-100 text-orange-950',
    dot: 'bg-orange-400',
    label: 'نیازمند توجه',
  },
  high: {
    container: 'border-orange-300 bg-orange-200 text-orange-950',
    dot: 'bg-orange-600',
    label: 'اولویت بالا',
  },
  critical: {
    container: 'border-rose-300 bg-rose-100 text-rose-950',
    dot: 'bg-rose-600',
    label: 'نزدیک به پایان مهلت',
  },
  breached: {
    container: 'border-red-900 bg-red-800 text-white',
    dot: 'bg-white',
    label: 'مهلت بررسی گذشته',
  },
};

const fa = (value: number) => new Intl.NumberFormat('fa-IR').format(value);

function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  if (hours > 0) return hours + ' ساعت و ' + minutes + ' دقیقه';
  if (minutes > 0) return minutes + ' دقیقه';
  return Math.max(1, safeSeconds) + ' ثانیه';
}

export function SlaAgeIndicator({ sla, now }: Props) {
  if (sla.remaining_seconds === null) {
    return <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600">زمان‌بندی سروری برای این پرونده در دسترس نیست.</div>;
  }

  const locallyElapsedSeconds = sla.state === 'paused'
    ? 0
    : Math.max(0, Math.floor((now - sla.snapshot_at) / 1000));
  const remainingSeconds = sla.remaining_seconds - locallyElapsedSeconds;
  const elapsedSeconds = Math.max(0, sla.sla_target_minutes * 60 - remainingSeconds);
  const progress = elapsedSeconds / (sla.sla_target_minutes * 60);
  const breached = remainingSeconds < 0;
  let band: SlaBand = 'fresh';
  if (breached) band = 'breached';
  else if (progress >= 0.75) band = 'critical';
  else if (progress >= 0.5) band = 'high';
  else if (progress >= 0.25) band = 'attention';
  const style = bandStyles[band];
  const elapsed = formatDuration(elapsedSeconds);
  const detail = sla.state === 'paused'
    ? 'توقف با دلیل: ' + (sla.pause_reason || 'ثبت‌شده')
    : breached
      ? 'مهلت به مدت ' + formatDuration(Math.abs(remainingSeconds)) + ' گذشته است.'
      : formatDuration(remainingSeconds) + ' تا پایان مهلت باقی مانده است.';

  return (
    <div
      role="status"
      aria-label={style.label + '. زمان سپری‌شده ' + elapsed + '. ' + detail}
      className={'flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold ' + style.container}
    >
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className={'h-2.5 w-2.5 rounded-full ' + style.dot} />
        <Clock3 size={15} aria-hidden="true" />
        {sla.state === 'paused' ? 'SLA متوقف است' : style.label}
      </span>
      <span className="tabular-nums">زمان سپری‌شده: {fa(Math.floor(elapsedSeconds / 60))} دقیقه</span>
      <span className="font-medium">{detail}</span>
    </div>
  );
}
