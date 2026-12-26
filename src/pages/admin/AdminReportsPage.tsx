import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Database, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { hasSupabaseConfig, supabase } from '@/lib/supabase';

type RangeKey = 'today' | 'week' | 'month' | 'all' | 'custom';
type TimelineRow = { day: string; event: string; count?: number; event_count?: number; unique_actors?: number };
type PlaceRow = { city_key: string; city: string; province: string; cargo_count: number };
type RouteRow = { origin_city: string; destination_city: string; origin_province: string; destination_province: string; cargo_count: number };
type SearchSummary = { executions: number; unique_drivers: number; zero_result_executions: number; repeat_executions: number; results_total: number };
type PurchaseRow = { subscription_months: number; buyer_role: 'driver' | 'shipper'; purchase_count: number; revenue_toman: number };
type PopularPlan = { subscription_months: number; purchase_count: number };
type AdminAnalyticsReport = {
  error?: string;
  schema_version: number;
  from: string | null;
  to: string | null;
  operations?: {
    account_activity_timeline?: TimelineRow[];
    cargo_shipment_timeline?: TimelineRow[];
    driver_search_summary?: SearchSummary;
    driver_search_timeline?: Array<{ day: string; executions: number; unique_drivers: number; zero_result_executions: number }>;
    driver_search_places?: Array<{ city: string; province: string; searches: number; unique_drivers: number; zero_result_searches: number }>;
    cargo_origins?: PlaceRow[];
    cargo_destinations?: PlaceRow[];
    popular_routes?: RouteRow[];
  };
  finance?: {
    successful_subscription_purchases?: PurchaseRow[];
    popular_subscription_durations?: PopularPlan[];
    subscription_purchase_timeline?: Array<{ day: string; purchase_count: number; revenue_toman: number }>;
  };
};

const number = (value: number) => new Intl.NumberFormat('fa-IR').format(value || 0);
const money = (value: number) => new Intl.NumberFormat('fa-IR', { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0) + ' تومان';
const dayLabel = (value: string) => {
  const date = new Date(value + 'T00:00:00');
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric' }).format(date);
};

function ChartPanel({ title, subtitle, source, formula, className = '', children }: {
  title: string; subtitle: string; source: string; formula: string; className?: string; children: React.ReactNode;
}) {
  return <section className={'min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_3px_18px_rgba(13,44,84,.045)] ' + className}>
    <header className="border-b border-slate-100 px-4 py-4 sm:px-5">
      <h2 className="text-base font-black text-[#173653] sm:text-lg">{title}</h2>
      <p className="mt-1 text-xs leading-5 text-slate-500">{subtitle}</p>
    </header>
    <div className="min-w-0 px-3 py-4 sm:px-5 sm:py-5">{children}</div>
    <footer className="grid gap-1 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[10px] leading-5 text-slate-500 sm:px-5">
      <p><b className="text-slate-700">منبع داده:</b> {source}</p>
      <p><b className="text-slate-700">محاسبه:</b> {formula}</p>
    </footer>
  </section>;
}

function NoData({ title, detail = 'در بازه انتخاب‌شده داده معتبر کافی ثبت نشده است.' }: { title: string; detail?: string }) {
  return <div className="flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-7 text-center">
    <Database size={24} className="text-slate-400" />
    <p className="mt-3 text-sm font-black text-slate-700">{title}</p>
    <p className="mt-1 max-w-md text-xs leading-6 text-slate-500">{detail}</p>
  </div>;
}

function PermissionMessage() {
  return <NoData title="دسترسی این بخش برای حساب شما فعال نیست" detail="این بخش فقط برای ادمین کل یا ادمین دارای مجوز مربوطه نمایش داده می‌شود." />;
}

function TimelineArea({ rows }: { rows: TimelineRow[] }) {
  const names = [
    { key: 'cargo.created', label: 'ثبت بار', color: '#087E8B' },
    { key: 'cargo.offer_accepted', label: 'توافق', color: '#6B4EFF' },
    { key: 'shipment.created', label: 'شروع حمل', color: '#D97706' },
    { key: 'cargo.cancelled', label: 'لغو', color: '#D14343' },
  ];
  const days = [...new Set(rows.map(row => row.day))].sort();
  if (!days.length) return <NoData title="رویداد بار و حمل ثبت نشده است" />;
  const max = Math.max(1, ...rows.map(row => row.count || 0));
  const width = 720, height = 250, left = 44, right = 12, top = 18, bottom = 38;
  const x = (index: number) => left + index * (width - left - right) / Math.max(1, days.length - 1);
  const y = (value: number) => top + (height - top - bottom) * (1 - value / max);
  return <div>
    <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2">{names.map(item => <span key={item.key} className="inline-flex items-center gap-2 text-[11px] font-bold text-slate-600"><i className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />{item.label}</span>)}</div>
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="روند روزانه رویدادهای چرخه بار و حمل">
      {[0, .25, .5, .75, 1].map(t => <g key={t}><line x1={left} x2={width-right} y1={top+(height-top-bottom)*t} y2={top+(height-top-bottom)*t} stroke="#E5EAF0" strokeDasharray="3 5" /><text x={left-8} y={top+(height-top-bottom)*t+4} textAnchor="end" fontSize="10" fill="#718096">{Math.round(max*(1-t))}</text></g>)}
      {names.map(item => {
        const points = days.map((day, index) => {
          const value = rows.filter(row => row.day === day && row.event === item.key).reduce((sum, row) => sum + (row.count || 0), 0);
          return x(index) + ',' + y(value);
        }).join(' ');
        return <polyline key={item.key} points={points} fill="none" stroke={item.color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />;
      })}
      {days.filter((_, index) => index % Math.max(1, Math.ceil(days.length / 8)) === 0).map(day => <text key={day} x={x(days.indexOf(day))} y={height-8} textAnchor="middle" fontSize="10" fill="#718096">{dayLabel(day)}</text>)}
    </svg>
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{names.map(item => {
      const total = rows.filter(row => row.event === item.key).reduce((sum, row) => sum + (row.count || 0), 0);
      return <div key={item.key} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-bold text-slate-500">{item.label}</p><p className="mt-1 text-lg font-black tabular-nums text-slate-800">{number(total)}</p></div>;
    })}</div>
  </div>;
}

function ActivityHeatmap({ rows }: { rows: TimelineRow[] }) {
  const totals = new Map<string, number>();
  rows.forEach(row => totals.set(row.day, (totals.get(row.day) || 0) + (row.event_count || 0)));
  const days = [...totals.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  if (!days.length) return <NoData title="رویداد فعالیت کاربران ثبت نشده است" />;
  const max = Math.max(1, ...days.map(([, value]) => value));
  return <div>
    <div className="grid grid-cols-7 gap-1.5 sm:gap-2">{days.map(([day, value]) => {
      const intensity = value / max;
      return <div key={day} title={dayLabel(day) + ' · ' + number(value) + ' رویداد'} className="flex aspect-square min-w-0 flex-col items-center justify-center rounded-lg border border-emerald-100 p-1" style={{ backgroundColor: 'rgba(5,150,105,' + (0.08 + intensity * 0.78) + ')' }}>
        <span className="text-[9px] font-bold text-emerald-950">{new Date(day + 'T00:00:00').getDate()}</span>
        <span className="mt-0.5 hidden text-[9px] tabular-nums text-emerald-950 sm:block">{number(value)}</span>
      </div>;
    })}</div>
    <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500"><span>فعالیت کمتر</span><div className="flex gap-1">{[.12,.3,.5,.72,.9].map(v => <i key={v} className="h-3 w-5 rounded-sm" style={{ backgroundColor: 'rgba(5,150,105,' + v + ')' }} />)}</div><span>فعالیت بیشتر</span></div>
    <p className="mt-3 text-xs text-slate-500">مجموع رویدادهای ثبت‌شده: <b className="text-slate-800">{number(days.reduce((sum, [, value]) => sum + value, 0))}</b></p>
  </div>;
}

function Treemap({ rows }: { rows: PlaceRow[] }) {
  const sorted = rows.filter(row => row.cargo_count > 0).sort((a, b) => b.cargo_count - a.cargo_count).slice(0, 12);
  if (!sorted.length) return <NoData title="داده مبدأ معتبر موجود نیست" />;
  const palette = ['#155E75','#0F766E','#4338CA','#6D28D9','#9D174D','#9A3412','#3F6212','#1D4ED8','#7C2D12','#0E7490','#4C1D95','#166534'];
  return <div className="flex min-h-[220px] flex-wrap gap-1.5">
    {sorted.map((row, index) => <div key={row.city_key} className="flex min-w-[92px] flex-1 flex-col justify-between rounded-xl p-3 text-white" style={{ flexBasis: Math.max(20, row.cargo_count / sorted[0].cargo_count * 48) + '%', background: palette[index % palette.length] }}>
      <span className="text-xs font-black">{row.city}</span><span className="mt-3 text-lg font-black tabular-nums">{number(row.cargo_count)}</span><span className="text-[10px] opacity-80">{row.province}</span>
    </div>)}
  </div>;
}

function DestinationDonut({ rows }: { rows: PlaceRow[] }) {
  const sorted = rows.filter(row => row.cargo_count > 0).sort((a, b) => b.cargo_count - a.cargo_count).slice(0, 6);
  const total = sorted.reduce((sum, row) => sum + row.cargo_count, 0);
  if (!total) return <NoData title="داده مقصد معتبر موجود نیست" />;
  const colors = ['#7C3AED','#DB2777','#EA580C','#0891B2','#65A30D','#475569'];
  let offset = 0;
  const circumference = 2 * Math.PI * 68;
  return <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
    <div className="relative h-48 w-48 shrink-0">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" role="img" aria-label="سهم مقصدهای پرتکرار">
        <circle cx="90" cy="90" r="68" fill="none" stroke="#F1F5F9" strokeWidth="22" />
        {sorted.map((row, index) => {
          const length = row.cargo_count / total * circumference;
          const circle = <circle key={row.city_key} cx="90" cy="90" r="68" fill="none" stroke={colors[index]} strokeWidth="22" strokeDasharray={length + ' ' + (circumference - length)} strokeDashoffset={-offset} />;
          offset += length;
          return circle;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center"><b className="text-2xl font-black text-slate-800">{number(total)}</b><span className="text-[10px] text-slate-500">بار مقصد</span></div>
    </div>
    <div className="w-full space-y-2">{sorted.map((row, index) => <div key={row.city_key} className="flex items-center justify-between gap-3 text-xs"><span className="inline-flex min-w-0 items-center gap-2 font-bold text-slate-700"><i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: colors[index] }} />{row.city}</span><span className="shrink-0 tabular-nums text-slate-600">{number(row.cargo_count)} · {number(Math.round(row.cargo_count / total * 100))}٪</span></div>)}</div>
  </div>;
}

function SearchQuality({ summary }: { summary: SearchSummary }) {
  const zeroRate = summary.executions ? summary.zero_result_executions / summary.executions : 0;
  const repeatRate = summary.executions ? summary.repeat_executions / summary.executions : 0;
  if (!summary.executions) return <NoData title="جستجوی صریحی در این بازه ثبت نشده است" />;
  return <div className="space-y-5">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[['کل اجراها', summary.executions],['رانندگان یکتا', summary.unique_drivers],['بدون نتیجه', summary.zero_result_executions],['نتایج نمایش‌داده‌شده', summary.results_total]].map(([label, value]) => <div key={label} className="rounded-xl bg-rose-50 p-3"><p className="text-[10px] font-bold text-rose-700">{label}</p><p className="mt-1 text-xl font-black tabular-nums text-rose-950">{number(Number(value))}</p></div>)}
    </div>
    <div className="space-y-3">
      <div><div className="mb-1.5 flex justify-between text-xs"><b className="text-slate-700">نرخ جستجوی بی‌نتیجه</b><span className="font-black text-rose-700">{number(Math.round(zeroRate * 100))}٪</span></div><div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#E11D48]" style={{ width: zeroRate * 100 + '%' }} /></div></div>
      <div><div className="mb-1.5 flex justify-between text-xs"><b className="text-slate-700">سهم اجرای تکراری</b><span className="font-black text-orange-700">{number(Math.round(repeatRate * 100))}٪</span></div><div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#EA580C]" style={{ width: repeatRate * 100 + '%' }} /></div></div>
    </div>
  </div>;
}

function RouteTiles({ rows }: { rows: RouteRow[] }) {
  const sorted = rows.filter(row => row.cargo_count > 0).sort((a, b) => b.cargo_count - a.cargo_count).slice(0, 10);
  if (!sorted.length) return <NoData title="مسیر پرتکراری در این بازه ثبت نشده است" />;
  const max = sorted[0].cargo_count;
  return <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
    {sorted.map((row, index) => <div key={row.origin_city + row.destination_city} className="flex items-center gap-3 rounded-xl border border-orange-100 bg-orange-50/70 p-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-xs font-black text-white">{index + 1}</span>
      <div className="min-w-0 flex-1"><p className="truncate text-xs font-black text-orange-950">{row.origin_city} ← {row.destination_city}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-orange-100"><div className="h-full rounded-full bg-orange-600" style={{ width: row.cargo_count / max * 100 + '%' }} /></div></div>
      <b className="shrink-0 text-sm tabular-nums text-orange-900">{number(row.cargo_count)}</b>
    </div>)}
  </div>;
}

function PurchaseMatrix({ rows }: { rows: PurchaseRow[] }) {
  if (!rows.length) return <NoData title="خرید موفق اشتراکی در این بازه ثبت نشده است" />;
  const roles = [{ key: 'driver', label: 'راننده' }, { key: 'shipper', label: 'صاحب کالا' }] as const;
  const plans = [1, 2, 3];
  const max = Math.max(1, ...rows.map(row => row.purchase_count));
  return <div className="space-y-3">
    <div className="grid grid-cols-[90px_repeat(3,minmax(0,1fr))] gap-2 text-center text-[10px] font-black text-slate-500"><span className="text-right">نوع خریدار</span>{plans.map(plan => <span key={plan}>{number(plan)} ماهه</span>)}</div>
    {roles.map(role => <div key={role.key} className="grid grid-cols-[90px_repeat(3,minmax(0,1fr))] items-stretch gap-2">
      <div className="flex items-center text-xs font-black text-slate-700">{role.label}</div>
      {plans.map(plan => {
        const row = rows.find(item => item.buyer_role === role.key && item.subscription_months === plan);
        const count = row?.purchase_count || 0;
        return <div key={plan} className="flex min-h-[90px] flex-col items-center justify-center rounded-xl border border-amber-200 p-2 text-center" style={{ background: 'rgba(217,119,6,' + (0.05 + count / max * 0.28) + ')' }}>
          <b className="text-lg font-black tabular-nums text-amber-950">{number(count)}</b>
          <span className="mt-1 text-[9px] text-amber-900">{row ? money(Number(row.revenue_toman)) : 'بدون خرید'}</span>
        </div>;
      })}
    </div>)}
  </div>;
}

function PlanPodium({ rows }: { rows: PopularPlan[] }) {
  const sorted = [...rows].sort((a, b) => b.purchase_count - a.purchase_count);
  if (!sorted.length || !sorted.some(row => row.purchase_count > 0)) return <NoData title="رتبه‌بندی اشتراک‌ها هنوز داده‌ای ندارد" />;
  const max = Math.max(1, sorted[0].purchase_count);
  const heights = [76, 100, 64];
  const colors = ['#0E7490', '#0F766E', '#155E75'];
  return <div className="flex min-h-[220px] items-end justify-center gap-3 border-b-2 border-cyan-100 px-3 pb-3">
    {sorted.slice(0, 3).map((row, index) => <div key={row.subscription_months} className="flex w-1/3 max-w-[130px] flex-col items-center justify-end">
      <b className="mb-2 text-sm font-black tabular-nums text-cyan-950">{number(row.purchase_count)}</b>
      <div className="flex w-full flex-col items-center justify-center rounded-t-xl px-2 text-white" style={{ height: Math.max(54, heights[index] * row.purchase_count / max) + 'px', background: colors[index] }}>
        <span className="text-xl font-black">{number(index + 1)}</span><span className="text-[10px]">{number(row.subscription_months)} ماهه</span>
      </div>
    </div>)}
  </div>;
}

function UnavailableAnalysis({ title, detail }: { title: string; detail: string }) {
  return <ChartPanel title={title} subtitle={detail} source="مدل داده فعلی این شاخص را تولید نمی‌کند." formula="تا ایجاد منبع معتبر، هیچ مقدار یا نمودار تخمینی نمایش داده نمی‌شود."><NoData title="قابل محاسبه نیست" detail={detail} /></ChartPanel>;
}

export default function AdminReportsPage() {
  const { session, profile, isDemoMode } = useAuth();
  const [range, setRange] = useState<RangeKey>('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [report, setReport] = useState<AdminAnalyticsReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const requestedRange = useMemo(() => {
    const now = new Date();
    if (range === 'all') return { from: null, to: null, invalid: '' };
    if (range === 'custom') {
      if (!fromDate || !toDate) return { from: null, to: null, invalid: 'برای بازه دلخواه، تاریخ شروع و پایان را مشخص کنید.' };
      const start = new Date(fromDate + 'T00:00:00');
      const end = new Date(toDate + 'T00:00:00');
      if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start > end) {
        return { from: null, to: null, invalid: 'بازه انتخاب‌شده معتبر نیست.' };
      }
      end.setDate(end.getDate() + 1);
      return { from: start.toISOString(), to: end.toISOString(), invalid: '' };
    }
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    if (range === 'week') start.setDate(start.getDate() - 6);
    if (range === 'month') start.setDate(start.getDate() - 29);
    return { from: start.toISOString(), to: now.toISOString(), invalid: '' };
  }, [range, fromDate, toDate]);

  useEffect(() => {
    if (isDemoMode || !hasSupabaseConfig || !session || profile?.role !== 'admin' || requestedRange.invalid) {
      setReport(null);
      setError('');
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    void supabase.functions.invoke<AdminAnalyticsReport>('admin-analytics', {
      body: { from: requestedRange.from, to: requestedRange.to },
    }).then(({ data, error: invokeError }) => {
      if (!active) return;
      if (invokeError || !data || data.error) {
        setReport(null);
        setError(data?.error === 'ANALYTICS_SCHEMA_NOT_READY'
          ? 'زیرساخت گزارش‌گیری هنوز روی محیط متصل آماده نشده است.'
          : data?.error === 'ANALYTICS_PERMISSION_REQUIRED'
            ? 'مجوز مشاهده گزارش‌ها برای این حساب فعال نیست.'
            : 'دریافت گزارش واقعی انجام نشد. وضعیت اتصال و مجوز حساب را بررسی کنید.');
        return;
      }
      setReport(data);
    }).catch(() => {
      if (active) {
        setReport(null);
        setError('ارتباط با سرویس گزارش‌گیری برقرار نشد.');
      }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isDemoMode, session, profile?.role, requestedRange, refreshKey]);

  const operations = report?.operations;
  const finance = report?.finance;
  const ranges: { id: RangeKey; label: string }[] = [
    { id: 'today', label: 'امروز' }, { id: 'week', label: '۷ روز' }, { id: 'month', label: '۳۰ روز' },
    { id: 'all', label: 'از ابتدا' }, { id: 'custom', label: 'بازه دلخواه' },
  ];

  const accessBlocked = isDemoMode || !hasSupabaseConfig || !session || profile?.role !== 'admin';
  const hasLiveReport = !accessBlocked && !loading && !error && !!report;

  return <div dir="rtl" className="min-w-0 space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-black text-slate-400">تحلیل عملکرد شبکه</p><h1 className="mt-1 text-xl font-black text-[#173653] sm:text-2xl">گزارش‌ها و تحلیل‌های LOGIRAN</h1><p className="mt-2 max-w-3xl text-xs leading-6 text-slate-500">گزارش فقط از داده‌های ثبت‌شده و مجاز؛ بدون عدد نمایشی یا برآورد ساختگی.</p></div>
      <button type="button" onClick={() => setRefreshKey(value => value + 1)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-black text-slate-700 hover:bg-slate-50"><RefreshCw size={14} /> تازه‌سازی گزارش</button>
    </header>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-800"><CalendarDays size={17} /> بازه زمانی مشترک همه تحلیل‌ها</div>
      <div className="flex flex-wrap gap-2">{ranges.map(item => <button key={item.id} type="button" onClick={() => setRange(item.id)} className={'rounded-xl border px-3 py-2 text-xs font-bold transition ' + (range === item.id ? 'border-[#173653] bg-[#173653] text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50')}>{item.label}</button>)}</div>
      {range === 'custom' && <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">از تاریخ<input type="date" value={fromDate} onChange={event => setFromDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm" /></label><label className="text-xs font-bold text-slate-600">تا تاریخ<input type="date" value={toDate} onChange={event => setToDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm" /></label></div>}
      {requestedRange.invalid && <p className="mt-3 text-xs font-bold text-amber-700">{requestedRange.invalid}</p>}
      <p className="mt-3 text-[10px] leading-5 text-slate-400">بازه دلخواه شامل تمام روز انتخاب‌شده در تاریخ پایان است؛ «از ابتدا» بدون محدودیت زمانی درخواست می‌شود.</p>
    </section>

    {accessBlocked && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"><ShieldAlert size={18} className="mb-2" /><b>اتصال زنده گزارش در این محیط فعال نیست.</b><p className="text-xs">در حالت Demo یا بدون نشست واقعی ادمین، هیچ درخواست داده‌ای ارسال نمی‌شود. کادرهای گزارش برای نمایش ساختار باقی می‌مانند، اما هیچ عدد یا نمودار ساختگی نمایش داده نمی‌شود.</p></div>}
    {!accessBlocked && loading && <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><Activity size={18} className="animate-pulse" /> در حال دریافت آمار واقعی…</div>}
    {!accessBlocked && error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-900"><b>گزارش دریافت نشد</b><p className="text-xs">{error}</p></div>}
    {!accessBlocked && !loading && !error && !report && <NoData title="گزارشی برای نمایش دریافت نشده است" />}
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartPanel className="lg:col-span-8" title="روند چرخه بار و حمل" subtitle="تغییر روزانه ثبت بار، توافق، شروع حمل و لغو؛ مقادیر کل هر رویداد نیز پایین نمودار آمده است." source="private.analytics_events" formula="شمارش روزانه رویدادهای cargo.created، cargo.offer_accepted، shipment.created و cargo.cancelled.">
          {!hasLiveReport ? <NoData title="آمار واقعی بار و حمل در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <TimelineArea rows={operations.cargo_shipment_timeline || []} /> : <PermissionMessage />}
        </ChartPanel>

        <UnavailableAnalysis title="قیف تبدیل بار تا تکمیل حمل" detail="برای محاسبه معتبر قیف، باید مراحل هر بار با شناسه مشترک و تعریف cohort یکسان ثبت شوند. read-model فعلی این خروجی را ندارد؛ بنابراین نرخ تبدیل تخمینی نمایش داده نمی‌شود." />

        <ChartPanel className="lg:col-span-5" title="نقشه حرارتی فعالیت کاربران" subtitle="تراکم رویدادهای ثبت‌نام و استفاده در روزهای بازه انتخابی." source="private.analytics_events" formula="جمع رویدادهای account.registered، app.opened و app.session_started به تفکیک روز.">
          {!hasLiveReport ? <NoData title="آمار فعالیت کاربران در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <ActivityHeatmap rows={operations.account_activity_timeline || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-7" title="پرتکرارترین مسیرهای بار" subtitle="رتبه مسیرها بر اساس تعداد بار یکتا؛ این داده به‌تنهایی نماینده تقاضای جستجوی رانندگان نیست." source="private.cargo_route_snapshots" formula="شمارش آخرین نسخه snapshot هر cargo بر اساس مبدأ و مقصد؛ بدون GPS.">
          {!hasLiveReport ? <NoData title="آمار مسیرها در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <RouteTiles rows={operations.popular_routes || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-4" title="ترکیب مبدأهای بار" subtitle="سهم نسبی شهرهای پرتکرار از کل مبدأهای ثبت‌شده." source="private.cargo_route_snapshots" formula="تعداد cargo یکتا به تفکیک origin_city_key.">
          {!hasLiveReport ? <NoData title="آمار مبدأها در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <Treemap rows={operations.cargo_origins || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-4" title="توزیع مقصدهای بار" subtitle="سهم مقصدهای اصلی؛ حلقه مجموع بارهای شهرهای پرتکرار را نشان می‌دهد." source="private.cargo_route_snapshots" formula="تعداد cargo یکتا به تفکیک destination_city_key؛ شش مقصد نخست.">
          {!hasLiveReport ? <NoData title="آمار مقصدها در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <DestinationDonut rows={operations.cargo_destinations || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-4" title="کیفیت جستجوی رانندگان" subtitle="تعداد جستجو، راننده یکتا، نتیجه صفر و سهم تکرار." source="private.analytics_events" formula="رویدادهای صریح driver.search_executed؛ تکرار = اجرا منهای راننده یکتا.">
          {!hasLiveReport ? <NoData title="آمار جستجو در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations?.driver_search_summary ? <SearchQuality summary={operations.driver_search_summary} /> : operations ? <NoData title="جستجوی راننده در این بازه ثبت نشده است" /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-7" title="خرید موفق اشتراک و مبلغ" subtitle="مقایسه تعداد خرید و مبلغ به تفکیک نوع خریدار و مدت اشتراک." source="private.subscription_purchases" formula="شمارش و جمع amount_toman؛ فقط پرداخت‌های تأییدشده و ثبت‌شده.">
          {!hasLiveReport ? <NoData title="آمار خرید اشتراک در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : finance ? <PurchaseMatrix rows={finance.successful_subscription_purchases || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-5" title="محبوبیت مدت اشتراک" subtitle="رتبه‌بندی بر اساس تعداد خرید موفق، نه مبلغ فروش." source="private.subscription_purchases" formula="شمارش خریدهای موفق به تفکیک subscription_months.">
          {!hasLiveReport ? <NoData title="رتبه‌بندی اشتراک در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : finance ? <PlanPodium rows={finance.popular_subscription_durations || []} /> : <PermissionMessage />}
        </ChartPanel>

        <UnavailableAnalysis title="عرضه در برابر تقاضای جستجوی مسیر" detail="رویداد جستجوی فعلی شهر جستجو را ثبت می‌کند، نه جفت مبدأ و مقصد؛ مقایسه عرضه و تقاضا برای مسیر یکسان تا افزودن داده معتبر مسیر جستجو غیرفعال می‌ماند." />
      </div>

    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"><div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-slate-500" /><div><h2 className="text-sm font-black text-slate-800">امنیت و حدود گزارش</h2><p className="mt-1 text-xs leading-6 text-slate-600">درخواست فقط با نشست معتبر Supabase ارسال می‌شود. Edge Function نقش حساب را بررسی می‌کند و read-model مجوز هر حوزه را مستقل می‌سنجد. کلید service_role هرگز به مرورگر ارسال نمی‌شود. اطلاعات فنی مانند latency، P95، خطا و Crash تا اتصال telemetry واقعی میزبان نمایش داده نمی‌شوند.</p></div></div></section>
  </div>;
}
