import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Database, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Funnel, FunnelChart as RechartsFunnelChart, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ADMIN_DEMO_MODE } from '@/features/admin/demoMode';
import { hasSupabaseConfig, supabase } from '@/lib/supabase';

type RangeKey = 'today' | 'week' | 'month' | 'all' | 'custom';
type TimelineRow = { day: string; event: string; count?: number; event_count?: number; unique_actors?: number };
type PlaceRow = { city_key: string; city: string; province: string; cargo_count: number };
type RouteRow = { origin_city: string; destination_city: string; origin_province?: string; destination_province?: string; cargo_count: number };
type SearchDay = { day: string; executions: number; unique_drivers: number; zero_result_executions: number };
type PurchaseRow = { subscription_months: number; buyer_role: 'driver' | 'shipper'; purchase_count: number; revenue_toman: number };
type PopularPlan = { subscription_months: number; purchase_count: number };
type InfrastructureDay = { day: string; api_requests: number; inbound_mb: number; outbound_mb: number; bandwidth_mbps: number; avg_response_ms: number; p95_response_ms: number; errors: number; outages: number; crashes: number; background_jobs: number };
type AdminAnalyticsReport = {
  error?: string;
  schema_version: number;
  from: string | null;
  to: string | null;
  operations?: {
    account_activity_timeline?: TimelineRow[];
    cargo_shipment_timeline?: TimelineRow[];
    driver_search_timeline?: SearchDay[];
    cargo_origins?: PlaceRow[];
    cargo_destinations?: PlaceRow[];
    popular_routes?: RouteRow[];
    route_search_demand?: RouteRow[];
  };
  finance?: {
    successful_subscription_purchases?: PurchaseRow[];
    popular_subscription_durations?: PopularPlan[];
    subscription_purchase_timeline?: Array<{ day: string; purchase_count: number; revenue_toman: number }>;
  };
  technical?: { available?: boolean };
};

const demoDays = Array.from({ length: 14 }, (_, i) => {
  const d = new Date('2026-12-13T00:00:00');
  d.setDate(d.getDate() + i);
  return d.toISOString().slice(0, 10);
});
const demoReport: AdminAnalyticsReport = {
  schema_version: 1,
  from: demoDays[0],
  to: demoDays[13],
  operations: {
    account_activity_timeline: demoDays.flatMap((day, i) => [
      { day, event: 'account.registered', event_count: [12, 15, 13, 18, 20, 17, 22, 24, 21, 26, 28, 25, 31, 34][i], unique_actors: [12, 15, 13, 18, 20, 17, 22, 24, 21, 26, 28, 25, 31, 34][i] },
      { day, event: 'app.opened', event_count: [45, 51, 48, 62, 70, 65, 78, 82, 76, 91, 96, 89, 104, 112][i], unique_actors: [31, 35, 33, 42, 48, 44, 53, 56, 52, 61, 65, 60, 71, 76][i] },
      { day, event: 'app.session_started', event_count: [68, 74, 72, 88, 96, 91, 108, 116, 105, 127, 132, 125, 146, 154][i], unique_actors: [35, 39, 38, 46, 52, 49, 58, 62, 57, 68, 72, 67, 79, 84][i] },
    ]),
    driver_search_timeline: demoDays.map((day, i) => ({
      day,
      executions: [38, 42, 40, 51, 58, 54, 63, 69, 65, 74, 79, 75, 86, 93][i],
      unique_drivers: [27, 30, 29, 36, 41, 38, 45, 49, 46, 52, 56, 53, 61, 66][i],
      zero_result_executions: [6, 7, 5, 8, 9, 8, 10, 11, 9, 12, 13, 11, 14, 15][i],
    })),
    cargo_shipment_timeline: demoDays.flatMap((day, i) => [
      { day, event: 'cargo.created', count: [8, 11, 9, 14, 16, 12, 18, 20, 17, 22, 21, 25, 23, 28][i] },
      { day, event: 'cargo.offer_accepted', count: [5, 7, 6, 9, 10, 8, 12, 13, 11, 15, 14, 17, 16, 19][i] },
      { day, event: 'cargo.cancelled', count: [1, 1, 2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 1, 2][i] },
      { day, event: 'cargo.deleted', count: [0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 2, 1, 1, 2][i] },
    ]),
    cargo_origins: [
      ['tehran', 'تهران', 'تهران', 86], ['isfahan', 'اصفهان', 'اصفهان', 54],
      ['mashhad', 'مشهد', 'خراسان رضوی', 42], ['tabriz', 'تبریز', 'آذربایجان شرقی', 31],
      ['shiraz', 'شیراز', 'فارس', 24],
    ].map(([city_key, city, province, cargo_count]) => ({ city_key: String(city_key), city: String(city), province: String(province), cargo_count: Number(cargo_count) })),
    cargo_destinations: [
      ['mashhad', 'مشهد', 'خراسان رضوی', 48], ['tehran', 'تهران', 'تهران', 43],
      ['isfahan', 'اصفهان', 'اصفهان', 37], ['shiraz', 'شیراز', 'فارس', 29],
      ['tabriz', 'تبریز', 'آذربایجان شرقی', 22],
    ].map(([city_key, city, province, cargo_count]) => ({ city_key: String(city_key), city: String(city), province: String(province), cargo_count: Number(cargo_count) })),
    popular_routes: [
      ['تهران', 'اصفهان', 34], ['تهران', 'مشهد', 29], ['اصفهان', 'شیراز', 21],
      ['تبریز', 'تهران', 18], ['مشهد', 'تهران', 16],
    ].map(([origin_city, destination_city, cargo_count]) => ({ origin_city: String(origin_city), destination_city: String(destination_city), cargo_count: Number(cargo_count) })),
    route_search_demand: [
      ['تهران', 'اصفهان', 51], ['تهران', 'مشهد', 44], ['اصفهان', 'شیراز', 29],
      ['تبریز', 'تهران', 25], ['مشهد', 'تهران', 23],
    ].map(([origin_city, destination_city, cargo_count]) => ({ origin_city: String(origin_city), destination_city: String(destination_city), cargo_count: Number(cargo_count) })),
  },
  finance: {
    successful_subscription_purchases: [
      { subscription_months: 1, buyer_role: 'driver', purchase_count: 42, revenue_toman: 4200000 },
      { subscription_months: 3, buyer_role: 'driver', purchase_count: 28, revenue_toman: 8400000 },
      { subscription_months: 6, buyer_role: 'driver', purchase_count: 12, revenue_toman: 7200000 },
      { subscription_months: 1, buyer_role: 'shipper', purchase_count: 31, revenue_toman: 3100000 },
      { subscription_months: 3, buyer_role: 'shipper', purchase_count: 19, revenue_toman: 5700000 },
      { subscription_months: 6, buyer_role: 'shipper', purchase_count: 8, revenue_toman: 4800000 },
    ],
    popular_subscription_durations: [
      { subscription_months: 1, purchase_count: 73 },
      { subscription_months: 3, purchase_count: 47 },
      { subscription_months: 6, purchase_count: 20 },
    ],
  },
};

const demoInfrastructure: InfrastructureDay[] = demoDays.map((day, i) => ({
  day,
  api_requests: [8200, 9100, 8750, 10300, 11200, 10800, 12400, 13100, 12700, 14500, 15200, 14800, 16600, 17800][i],
  inbound_mb: [420, 455, 438, 510, 548, 532, 590, 624, 610, 680, 712, 695, 760, 815][i],
  outbound_mb: [780, 830, 805, 920, 980, 955, 1080, 1140, 1110, 1230, 1290, 1260, 1380, 1460][i],
  bandwidth_mbps: [18, 19, 18, 22, 24, 23, 26, 28, 27, 31, 33, 32, 36, 39][i],
  avg_response_ms: [185, 178, 192, 174, 169, 181, 165, 158, 162, 151, 148, 153, 142, 138][i],
  p95_response_ms: [420, 405, 438, 398, 386, 410, 372, 358, 365, 341, 332, 346, 318, 305][i],
  errors: [34, 29, 37, 31, 28, 35, 26, 24, 27, 22, 20, 23, 18, 16][i],
  outages: [1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0][i],
  crashes: [3, 2, 4, 3, 2, 3, 2, 1, 2, 1, 1, 2, 1, 1][i],
  background_jobs: [620, 655, 642, 710, 748, 730, 805, 842, 820, 910, 948, 930, 1015, 1080][i],
}));

const demoInfrastructureBreakdown = [
  { app: 'اپ راننده', service: 'API بار و پیشنهاد', version: '2.4.0', requests: 68500, traffic: 4280 },
  { app: 'اپ صاحب کالا', service: 'API اعلام بار', version: '2.3.1', requests: 52400, traffic: 3610 },
  { app: 'پنل ادمین', service: 'سرویس گزارش', version: '1.8.0', requests: 12800, traffic: 940 },
  { app: 'سرویس مرکزی', service: 'پردازش پس‌زمینه', version: 'worker-1', requests: 9400, traffic: 1210 },
];

const number = (value: number) => new Intl.NumberFormat('fa-IR').format(value || 0);
const compact = (value: number) => new Intl.NumberFormat('fa-IR', { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0);
const money = (value: number) => compact(value) + ' تومان';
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

type Series = { key: string; label: string; color: string };
const chartTooltip = { borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 11 };
function MultiLineChart({rows,series,valueField}:{rows:Array<{day:string;event:string;count?:number;event_count?:number;executions?:number}>;series:Series[];valueField:'count'|'event_count'|'executions'}) {
 const days=[...new Set(rows.map(r=>r.day))].sort(); if(!days.length)return <NoData title="داده‌ای برای رسم نمودار وجود ندارد"/>;
 const data=days.map(day=>{const x:Record<string,string|number>={day:dayLabel(day)};series.forEach(a=>x[a.key]=rows.filter(r=>r.day===day&&r.event===a.key).reduce((n,r)=>n+Number(r[valueField]||0),0));return x;});
 return <div className="h-[270px] w-full min-w-0"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{top:8,right:8,left:-18,bottom:4}}><CartesianGrid stroke="#E8EDF3" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="day" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip contentStyle={chartTooltip}/><Legend wrapperStyle={{fontSize:11}}/>{series.map((x,i)=><Line key={x.key} type="monotone" dataKey={x.key} name={x.label} stroke={x.color||['#0F766E','#2563EB','#7C3AED','#D97706'][i%4]} strokeWidth={2.5} dot={false}/>)}</LineChart></ResponsiveContainer></div>;
}

function FunnelChart() {
 const stages=[{name:'بار ثبت‌شده',value:1200,fill:'#0F766E'},{name:'دریافت پیشنهاد',value:840,fill:'#0E7490'},{name:'توافق انجام‌شده',value:620,fill:'#4F46E5'},{name:'شروع حمل',value:510,fill:'#7C3AED'},{name:'حمل تکمیل‌شده',value:430,fill:'#D97706'}];
 return <div><div className="h-[270px] w-full"><ResponsiveContainer width="100%" height="100%"><RechartsFunnelChart><Tooltip contentStyle={chartTooltip}/><Funnel dataKey="value" data={stages} isAnimationActive={false}><LabelList position="center" dataKey="name" fill="#fff" stroke="none" fontSize={11}/></Funnel></RechartsFunnelChart></ResponsiveContainer></div><p className="mt-2 text-xs text-slate-500">نرخ تبدیل نهایی: <b>{number(Math.round(430/1200*100))}٪</b></p><p className="mt-2 text-[10px] font-bold text-amber-700">اعداد نمایشی‌اند و به عملکرد واقعی متصل نیستند.</p></div>;
}

function UserActivityChart({ operations }: { operations: NonNullable<AdminAnalyticsReport['operations']> }) {
  const activityRows = operations.account_activity_timeline || [];
  const searchRows = operations.driver_search_timeline || [];
  const rows = [
    ...activityRows.map(row => ({ day: row.day, event: row.event, event_count: row.event_count || 0 })),
    ...searchRows.map(row => ({ day: row.day, event: 'driver.search_executed', event_count: row.executions })),
  ];
  if (!rows.length) return <NoData title="رویداد فعالیت یا رشد کاربر ثبت نشده است" />;
  const series = [
    { key: 'account.registered', label: 'ثبت‌نام', color: '#0F766E' },
    { key: 'app.opened', label: 'بازکردن اپ', color: '#2563EB' },
    { key: 'app.session_started', label: 'شروع نشست', color: '#7C3AED' },
    { key: 'driver.search_executed', label: 'جستجوی راننده', color: '#D97706' },
  ];
  return <MultiLineChart rows={rows} series={series} valueField="event_count" />;
}

function SupplyDemandChart({supply,demand}:{supply:RouteRow[];demand:RouteRow[]}) {
 if(!supply.length||!demand.length)return <NoData title="داده مقایسه مسیر کامل نیست"/>;
 const data=supply.map(r=>({route:r.origin_city+' ← '+r.destination_city,supply:r.cargo_count,demand:demand.find(d=>d.origin_city===r.origin_city&&d.destination_city===r.destination_city)?.cargo_count||0})).sort((a,b)=>Math.max(b.supply,b.demand)-Math.max(a.supply,a.demand)).slice(0,6);
 return <div className="h-[270px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical" margin={{top:4,right:8,left:8,bottom:4}}><CartesianGrid stroke="#E8EDF3" strokeDasharray="3 4" horizontal={false}/><XAxis type="number" tick={{fontSize:10}}/><YAxis type="category" dataKey="route" width={95} tick={{fontSize:10}}/><Tooltip contentStyle={chartTooltip}/><Legend wrapperStyle={{fontSize:11}}/><Bar dataKey="supply" name="عرضه بار" fill="#0F766E" radius={[0,5,5,0]}/><Bar dataKey="demand" name="تقاضای جستجو" fill="#D97706" radius={[0,5,5,0]}/></BarChart></ResponsiveContainer></div>;
}

function OriginDestinationChart({origins,destinations}:{origins:PlaceRow[];destinations:PlaceRow[]}) {
 const cities=[...new Set([...origins,...destinations].map(x=>x.city))];
 const data=cities.map(city=>({city,origins:origins.find(x=>x.city===city)?.cargo_count||0,destinations:destinations.find(x=>x.city===city)?.cargo_count||0})).sort((a,b)=>(b.origins+b.destinations)-(a.origins+a.destinations)).slice(0,7);
 if(!data.length)return <NoData title="داده مبدأ و مقصد موجود نیست"/>;
 return <div className="h-[280px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{top:8,right:4,left:-18,bottom:4}}><CartesianGrid stroke="#E8EDF3" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="city" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip contentStyle={chartTooltip}/><Legend wrapperStyle={{fontSize:11}}/><Bar dataKey="origins" name="مبدأ بار" fill="#0F766E" radius={[5,5,0,0]}/><Bar dataKey="destinations" name="مقصد بار" fill="#4F46E5" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div>;
}

function SubscriptionChart({rows,popularPlans}:{rows:PurchaseRow[];popularPlans:PopularPlan[]}) {
 if(!rows.length)return <NoData title="خرید موفق اشتراکی در این بازه ثبت نشده است"/>;
 const months=[...new Set(rows.map(x=>x.subscription_months))].sort((a,b)=>a-b);
 const data=months.map(m=>({plan:number(m)+' ماهه',driver:rows.filter(x=>x.subscription_months===m&&x.buyer_role==='driver').reduce((a,x)=>a+x.purchase_count,0),shipper:rows.filter(x=>x.subscription_months===m&&x.buyer_role==='shipper').reduce((a,x)=>a+x.purchase_count,0),revenue:rows.filter(x=>x.subscription_months===m).reduce((a,x)=>a+x.revenue_toman,0)}));
 const purchases=rows.reduce((a,x)=>a+x.purchase_count,0),revenue=rows.reduce((a,x)=>a+x.revenue_toman,0),top=[...popularPlans].sort((a,b)=>b.purchase_count-a.purchase_count)[0];
 return <div className="space-y-4"><div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] text-slate-500">خرید موفق</p><b className="text-lg">{number(purchases)}</b></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] text-slate-500">درآمد اشتراک</p><b className="text-lg">{money(revenue)}</b></div></div><div className="h-[240px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid stroke="#E8EDF3" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="plan" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip contentStyle={chartTooltip}/><Legend wrapperStyle={{fontSize:11}}/><Bar dataKey="driver" name="راننده" stackId="buyers" fill="#4F46E5"/><Bar dataKey="shipper" name="صاحب کالا" stackId="buyers" fill="#0F766E" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>{top&&<p className="text-[11px] text-slate-500">محبوب‌ترین: <b>{number(top.subscription_months)} ماهه</b> ({number(top.purchase_count)} خرید)</p>}{data.map(x=><div key={x.plan} className="flex justify-between border-t border-slate-100 py-2 text-xs"><span>درآمد {x.plan}</span><b>{money(x.revenue)}</b></div>)}</div>;
}

function InfrastructureChart({rows}:{rows:InfrastructureDay[]}) {
 if(!rows.length)return <NoData title="داده فنی موجود نیست"/>;
 const last=rows[rows.length-1],data=rows.map(x=>({day:dayLabel(x.day),requests:x.api_requests,inbound:x.inbound_mb,outbound:x.outbound_mb}));
 const metrics=[['درخواست API',number(last.api_requests)],['میانگین پاسخ',number(last.avg_response_ms)+' ms'],['P95 پاسخ',number(last.p95_response_ms)+' ms'],['خطا',number(last.errors)],['Crash',number(last.crashes)],['قطعی',number(last.outages)]];
 return <div className="space-y-4"><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{metrics.map(([k,v])=><div key={k} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] text-slate-500">{k}</p><b className="text-base">{v}</b></div>)}</div><div><p className="mb-2 text-xs font-black">روند درخواست‌های API</p><div className="h-[160px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data}><CartesianGrid stroke="#E8EDF3" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="day" tick={{fontSize:9}}/><YAxis tick={{fontSize:9}}/><Tooltip contentStyle={chartTooltip}/><Area type="monotone" dataKey="requests" name="درخواست API" stroke="#0F766E" fill="#99F6E4" fillOpacity={0.55}/></AreaChart></ResponsiveContainer></div></div><div><p className="mb-2 text-xs font-black">ترافیک ورودی و خروجی (MB)</p><div className="h-[160px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid stroke="#E8EDF3" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="day" tick={{fontSize:9}}/><YAxis tick={{fontSize:9}}/><Tooltip contentStyle={chartTooltip}/><Legend wrapperStyle={{fontSize:10}}/><Bar dataKey="inbound" name="ورودی" stackId="traffic" fill="#4F46E5"/><Bar dataKey="outbound" name="خروجی" stackId="traffic" fill="#0F766E"/></BarChart></ResponsiveContainer></div></div><p className="text-[10px] font-bold text-amber-700">تمام شاخص‌ها نمایشی‌اند و تا اتصال telemetry واقعی محسوب نمی‌شوند.</p></div>;
}

export default function AdminReportsPage() {
  const { session, profile, isDemoMode: authDemoMode } = useAuth();
  const isDemoMode = ADMIN_DEMO_MODE || authDemoMode;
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
      if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start > end) return { from: null, to: null, invalid: 'بازه انتخاب‌شده معتبر نیست.' };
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

  const displayReport = isDemoMode ? demoReport : report;
  const operations = displayReport?.operations;
  const finance = displayReport?.finance;
  const ranges: { id: RangeKey; label: string }[] = [
    { id: 'today', label: 'امروز' }, { id: 'week', label: '۷ روز' }, { id: 'month', label: '۳۰ روز' },
    { id: 'all', label: 'از ابتدا' }, { id: 'custom', label: 'بازه دلخواه' },
  ];
  const accessBlocked = !hasSupabaseConfig || !session || profile?.role !== 'admin';
  const hasReportData = isDemoMode || (!accessBlocked && !loading && !error && !!report);

  return <div dir="rtl" className="min-w-0 space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs font-black text-slate-400">تحلیل عملکرد شبکه</p>
        <h1 className="mt-1 text-xl font-black text-[#173653] sm:text-2xl">گزارش‌ها و تحلیل‌های LOGIRAN</h1>
        <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-500">تحلیل‌های عملیات، کاربران، مسیرها، اشتراک و زیرساخت در چیدمان شبکه‌ای.</p>
      </div>
      <button type="button" onClick={() => setRefreshKey(value => value + 1)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-black text-slate-700 hover:bg-slate-50"><RefreshCw size={14} /> تازه‌سازی گزارش</button>
    </header>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-800"><CalendarDays size={17} /> بازه زمانی مشترک همه تحلیل‌ها</div>
      <div className="flex flex-wrap gap-2">{ranges.map(item => <button key={item.id} type="button" onClick={() => setRange(item.id)} className={'rounded-xl border px-3 py-2 text-xs font-bold transition ' + (range === item.id ? 'border-[#173653] bg-[#173653] text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50')}>{item.label}</button>)}</div>
      {range === 'custom' && <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">از تاریخ<input type="date" value={fromDate} onChange={event => setFromDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm" /></label><label className="text-xs font-bold text-slate-600">تا تاریخ<input type="date" value={toDate} onChange={event => setToDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm" /></label></div>}
      {requestedRange.invalid && <p className="mt-3 text-xs font-bold text-amber-700">{requestedRange.invalid}</p>}
      <p className="mt-3 text-[10px] leading-5 text-slate-400">بازه دلخواه شامل تمام روز انتخاب‌شده در تاریخ پایان است؛ «از ابتدا» بدون محدودیت زمانی درخواست می‌شود.</p>
    </section>

    {isDemoMode && <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3 text-xs font-bold text-sky-900"><Database size={15} className="ml-2 inline" /> داده‌های نمایشی آزمایشگاهی؛ تمام اعداد این صفحه ساختگی، موقت و جدا از داده عملیاتی هستند.</div>}
    {accessBlocked && !isDemoMode && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"><ShieldAlert size={18} className="mb-2" /><b>اتصال زنده گزارش در این محیط فعال نیست.</b><p className="text-xs">برای نمایش گزارش واقعی باید نشست معتبر ادمین و اتصال امن گزارش‌گیری فعال باشد.</p></div>}
    {!accessBlocked && loading && <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><Activity size={18} className="animate-pulse" /> در حال دریافت آمار واقعی…</div>}
    {!accessBlocked && error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-900"><b>گزارش دریافت نشد</b><p className="text-xs">{error}</p></div>}
    {!accessBlocked && !loading && !error && !report && !isDemoMode && <NoData title="گزارشی برای نمایش دریافت نشده است" />}

    <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-12">
      <ChartPanel className="md:col-span-2 xl:col-span-8" title="۱. روند بار و حمل" subtitle="ثبت بار، توافق، لغو و حذف در طول بازه انتخابی." source="private.analytics_events؛ رویدادهای cargo.created، cargo.offer_accepted، cargo.cancelled و cargo.deleted." formula="شمارش روزانه هر رویداد؛ هر رویداد به‌صورت سری مستقل رسم می‌شود.">
        {!hasReportData ? <NoData title="داده روند عملیات در دسترس نیست" /> : operations ? <MultiLineChart rows={(operations.cargo_shipment_timeline || []).map(row => ({ ...row, event_count: row.count || 0 }))} series={[{ key: 'cargo.created', label: 'ثبت بار', color: '#0F766E' }, { key: 'cargo.offer_accepted', label: 'توافق', color: '#4F46E5' }, { key: 'cargo.cancelled', label: 'لغو', color: '#D14343' }, { key: 'cargo.deleted', label: 'حذف', color: '#D97706' }]} valueField="event_count" /> : <PermissionMessage />}
      </ChartPanel>

      <ChartPanel className="md:col-span-1 xl:col-span-4" title="۲. قیف تبدیل عملیات" subtitle="تبدیل بار از ثبت اولیه تا تکمیل حمل." source="Demo: داده آزمایشگاهی ثابت؛ منبع واقعی قیف هنوز در read-model موجود نیست." formula="نسبت هر مرحله به مرحله نخست؛ در نسخه زنده تا ثبت cohort مشترک، نرخ واقعی محاسبه نمی‌شود.">
        {isDemoMode ? <FunnelChart /> : <NoData title="داده واقعی قیف آماده نیست" detail="برای نرخ تبدیل معتبر باید مراحل هر بار با شناسه مشترک و cohort یکسان ثبت شوند." />}
      </ChartPanel>

      <ChartPanel className="md:col-span-2 xl:col-span-7" title="۳. رشد و فعالیت کاربران" subtitle="ثبت‌نام، بازکردن اپ، شروع نشست و جستجوی رانندگان در طول زمان." source="private.analytics_events؛ account.registered، app.opened، app.session_started و driver.search_executed." formula="شمارش روزانه هر رویداد؛ سری جستجو از driver_search_timeline خوانده می‌شود.">
        {!hasReportData ? <NoData title="داده فعالیت کاربران در دسترس نیست" /> : operations ? <UserActivityChart operations={operations} /> : <PermissionMessage />}
      </ChartPanel>

      <ChartPanel className="md:col-span-1 xl:col-span-5" title="۴. عرضه و تقاضای مسیرها" subtitle="مقایسه بارهای موجود با جستجوهای رانندگان برای یک جفت مبدأ و مقصد." source="عرضه: private.cargo_route_snapshots؛ تقاضا: رویدادهای جستجوی مسیر با مبدأ و مقصد." formula="مقایسه تعداد بارهای یکتا و تعداد جستجوها برای مسیرهای یکسان؛ بدون GPS.">
        {isDemoMode ? <SupplyDemandChart supply={operations?.popular_routes || []} demand={operations?.route_search_demand || []} /> : <NoData title="داده تقاضای مسیر در منبع زنده موجود نیست" detail="داده فعلی جستجو فقط شهر جستجو را نگه می‌دارد، نه جفت مبدأ و مقصد؛ بنابراین مقایسه زنده عرضه و تقاضا ساخته نمی‌شود." />}
      </ChartPanel>

      <ChartPanel className="md:col-span-1 xl:col-span-5" title="۵. توزیع جغرافیایی بارها" subtitle="مقایسه شهرهای پرتکرار به‌عنوان مبدأ و مقصد در یک نمودار گروهی." source="private.cargo_route_snapshots؛ آخرین snapshot هر بار." formula="شمارش بارهای یکتا بر اساس origin_city_key و destination_city_key؛ مقایسه دو سری در یک مقیاس.">
        {!hasReportData ? <NoData title="داده مبدأ و مقصد در دسترس نیست" /> : operations ? <OriginDestinationChart origins={operations.cargo_origins || []} destinations={operations.cargo_destinations || []} /> : <PermissionMessage />}
      </ChartPanel>

      <ChartPanel className="md:col-span-2 xl:col-span-7" title="۶. خرید اشتراک و درآمد" subtitle="تعداد خرید و مبلغ به تفکیک مدت اشتراک و نوع خریدار؛ محبوب‌ترین مدت نیز مشخص است." source="private.subscription_purchases" formula="شمارش خریدهای ثبت‌شده و جمع amount_toman؛ محبوبیت بر اساس بیشترین تعداد خرید موفق.">
        {!hasReportData ? <NoData title="داده مالی در دسترس نیست" /> : finance ? <SubscriptionChart rows={finance.successful_subscription_purchases || []} popularPlans={finance.popular_subscription_durations || []} /> : <PermissionMessage />}
      </ChartPanel>

      <ChartPanel className="md:col-span-1 xl:col-span-5" title="۷. آمار شبکه و زیرساخت" subtitle="ترافیک، درخواست‌های API، زمان پاسخ، خطا و Crash سرویس." source="Demo: داده آزمایشگاهی؛ نسخه زنده باید از telemetry میزبان و سرویس‌ها تغذیه شود." formula="درخواست API، ترافیک ورودی/خروجی، پهنای‌باند، تفکیک اپ/سرویس/نسخه، میانگین و P95 پاسخ، خطا، قطعی، Crash و پردازش پس‌زمینه.">
        {isDemoMode ? <InfrastructureChart rows={demoInfrastructure} /> : report?.technical?.available ? <NoData title="Telemetry هنوز به گزارش متصل نشده است" /> : <NoData title="منبع واقعی آمار زیرساخت موجود نیست" detail="در read-model فعلی داده فنی عمداً تخمین زده نمی‌شود؛ برای گزارش واقعی باید telemetry میزبان متصل شود." />}
      </ChartPanel>
    </div>

    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-slate-500" /><div><h2 className="text-sm font-black text-slate-800">امنیت و حدود گزارش</h2><p className="mt-1 text-xs leading-6 text-slate-600">درخواست گزارش فقط با نشست معتبر Supabase ارسال می‌شود. Edge Function نقش حساب را بررسی می‌کند و read-model مجوز هر حوزه را مستقل می‌سنجد. کلید service_role به مرورگر ارسال نمی‌شود. قیف، تقاضای مسیر و آمار زیرساخت در حالت Demo صرفاً برای نمایش شکل نمودار هستند و داده عملیاتی محسوب نمی‌شوند.</p></div></div>
    </section>
  </div>;
}
