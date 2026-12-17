import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { getSlaMetrics, IDENTITY_REVIEW_SLA_MINUTES, type SlaBand } from '@/features/admin/workflowSla';

type Props = {
  createdAt: string;
  targetMinutes?: number;
};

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

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${fa(rest)} دقیقه`;
  if (rest === 0) return `${fa(hours)} ساعت`;
  return `${fa(hours)} ساعت و ${fa(rest)} دقیقه`;
}

export function SlaAgeIndicator({ createdAt, targetMinutes = IDENTITY_REVIEW_SLA_MINUTES }: Props) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const metrics = getSlaMetrics(createdAt, now, targetMinutes);
  const style = bandStyles[metrics.band];
  const elapsed = formatDuration(metrics.elapsedMinutes);
  const detail = metrics.breached
    ? `مهلت به مدت ${formatDuration(metrics.elapsedMinutes - targetMinutes)} گذشته است.`
    : `${formatDuration(metrics.remainingMinutes)} تا پایان مهلت باقی مانده است.`;

  return (
    <div
      role="status"
      aria-label={`${style.label}. زمان انتظار ${elapsed}. ${detail}`}
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${style.container}`}
    >
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
        <Clock3 size={15} aria-hidden="true" />
        {style.label}
      </span>
      <span className="tabular-nums">زمان انتظار: {elapsed}</span>
      <span className="font-medium">{detail}</span>
    </div>
  );
}
