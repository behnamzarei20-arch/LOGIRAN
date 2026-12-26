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

const demoDays = Array.from({ length: 14 }, (_, i) => { const d = new Date('2026-12-01T00:00:00'); d.setDate(d.getDate()+i); return d.toISOString().slice(0,10); });
const demoReport: AdminAnalyticsReport = {
 schema_version:1, from:demoDays[0], to:demoDays[13],
 operations:{
  account_activity_timeline:demoDays.map((day,i)=>({day,event:'account.activity',event_count:[18,24,21,29,34,27,38,42,36,48,44,53,49,61][i]})),
  cargo_shipment_timeline:demoDays.flatMap((day,i)=>[
   {day,event:'cargo.created',count:[8,11,9,14,16,12,18,20,17,22,21,25,23,28][i]},
   {day,event:'cargo.offer_accepted',count:[5,7,6,9,10,8,12,13,11,15,14,17,16,19][i]},
   {day,event:'shipment.created',count:[3,4,4,6,7,5,8,9,8,10,10,12,11,14][i]},
   {day,event:'cargo.cancelled',count:[1,1,2,1,2,2,1,2,2,1,2,2,1,2][i]}
  ]),
  driver_search_summary:{executions:428,unique_drivers:296,zero_result_executions:64,repeat_executions:132,results_total:1840},
  cargo_origins:[['tehran','تهران','تهران',86],['isfahan','اصفهان','اصفهان',54],['mashhad','مشهد','خراسان رضوی',42],['tabriz','تبریز','آذربایجان شرقی',31],['shiraz','شیراز','فارس',24]].map(([city_key,city,province,cargo_count])=>({city_key:String(city_key),city:String(city),province:String(province),cargo_count:Number(cargo_count)})),
  cargo_destinations:[['mashhad','مشهد','خراسان رضوی',48],['tehran','تهران','تهران',43],['isfahan','اصفهان','اصفهان',37],['shiraz','شیراز','فارس',29],['tabriz','تبریز','آذربایجان شرقی',22]].map(([city_key,city,province,cargo_count])=>({city_key:String(city_key),city:String(city),province:String(province),cargo_count:Number(cargo_count)})),
  popular_routes:[['تهران','اصفهان',34],['تهران','مشهد',29],['اصفهان','شیراز',21],['تبریز','تهران',18],['مشهد','تهران',16]].map(([origin_city,destination_city,cargo_count])=>({origin_city:String(origin_city),destination_city:String(destination_city),origin_province:'نمونه',destination_province:'نمونه',cargo_count:Number(cargo_count)}))
 },
 finance:{
  successful_subscription_purchases:[
   {subscription_months:1,buyer_role:'driver',purchase_count:42,revenue_toman:4200000},
   {subscription_months:3,buyer_role:'driver',purchase_count:28,revenue_toman:8400000},
   {subscription_months:6,buyer_role:'driver',purchase_count:12,revenue_toman:7200000},
   {subscription_months:1,buyer_role:'shipper',purchase_count:31,revenue_toman:3100000},
   {subscription_months:3,buyer_role:'shipper',purchase_count:19,revenue_toman:5700000},
   {subscription_months:6,buyer_role:'shipper',purchase_count:8,revenue_toman:4800000}
  ],
  popular_subscription_durations:[{subscription_months:1,purchase_count:73},{subscription_months:3,purchase_count:47},{subscription_months:6,purchase_count:20}]
 }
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
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-slate-500">{names.map(item => {
      const total = rows.filter(row => row.event === item.key).reduce((sum, row) => sum + (row.count || 0), 0);
      return <span key={item.key}>{item.label}: <b className="text-slate-800">{number(total)}</b></span>;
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
  const sorted = rows.filter(row => row.cargo_count > 0).sort((a, b) => b.cargo_count - a.cargo_count).slice(0, 7);
  if (!sorted.length) return <NoData title="داده مبدأ معتبر موجود نیست" />;
  const max = Math.max(1, ...sorted.map(row => row.cargo_count));
  const width = 560, height = 250, left = 38, right = 12, top = 18, bottom = 54;
  const slot = (width - left - right) / sorted.length;
  const barWidth = Math.min(42, slot * .58);
  const chartHeight = height - top - bottom;
  return <div>
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="نمودار ستونی تعداد بار بر اساس شهر مبدأ">
      {[0,.25,.5,.75,1].map(t => <g key={t}>
        <line x1={left} x2={width-right} y1={top+chartHeight*t} y2={top+chartHeight*t} stroke="#E5EAF0" strokeDasharray="3 5"/>
        <text x={left-8} y={top+chartHeight*t+4} textAnchor="end" fontSize="10" fill="#718096">{number(Math.round(max*(1-t)))}</text>
      </g>)}
      {sorted.map((row,index) => {
        const barHeight = row.cargo_count/max*chartHeight;
        const x = left + slot*index + (slot-barWidth)/2;
        return <g key={row.city_key}>
          <rect x={x} y={top+chartHeight-barHeight} width={barWidth} height={barHeight} rx="6" fill={["#0F766E","#155E75","#4338CA","#6D28D9","#D97706","#0E7490","#64748B"][index]}/>
          <text x={x+barWidth/2} y={top+chartHeight-barHeight-7} textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">{number(row.cargo_count)}</text>
          <text x={x+barWidth/2} y={height-25} textAnchor="middle" fontSize="10" fill="#475569">{row.city}</text>
        </g>;
      })}
    </svg>
    <p className="mt-1 text-[10px] text-slate-500">۷ شهر نخست بر اساس تعداد بار ثبت‌شده</p>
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
  const resultExecutions = Math.max(0, summary.executions - summary.zero_result_executions);
  const radius = 62, circumference = 2 * Math.PI * radius;
  const zeroLength = zeroRate * circumference;
  return <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
    <div className="relative h-44 w-44 shrink-0">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img" aria-label="نمودار حلقه‌ای جستجوهای دارای نتیجه و بدون نتیجه">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="#D1FAE5" strokeWidth="20"/>
        <circle cx="80" cy="80" r={radius} fill="none" stroke="#E11D48" strokeWidth="20" strokeDasharray={zeroLength + " " + (circumference-zeroLength)} strokeLinecap="butt"/>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center"><b className="text-2xl font-black text-slate-800">{number(summary.executions)}</b><span className="text-[10px] text-slate-500">کل جستجوها</span></div>
    </div>
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between gap-3 text-xs"><span className="inline-flex items-center gap-2 font-bold text-slate-700"><i className="h-2.5 w-2.5 rounded-full bg-emerald-300"/>دارای نتیجه</span><b>{number(resultExecutions)} · {number(Math.round((1-zeroRate)*100))}٪</b></div>
      <div className="flex items-center justify-between gap-3 text-xs"><span className="inline-flex items-center gap-2 font-bold text-slate-700"><i className="h-2.5 w-2.5 rounded-full bg-rose-600"/>بدون نتیجه</span><b>{number(summary.zero_result_executions)} · {number(Math.round(zeroRate*100))}٪</b></div>
      <div className="border-t border-slate-100 pt-3">
        <div className="mb-1.5 flex justify-between text-xs"><b className="text-slate-700">سهم اجرای تکراری</b><span className="font-black text-orange-700">{number(Math.round(repeatRate*100))}٪</span></div>
        <div className="h-2.5 overflow-hidden rounded-full bg-orange-100"><div className="h-full rounded-full bg-orange-600" style={{width:repeatRate*100+'%'}}/></div>
      </div>
      <p className="text-[11px] text-slate-500">رانندگان یکتا: <b className="text-slate-800">{number(summary.unique_drivers)}</b> · نتایج نمایش‌داده‌شده: <b className="text-slate-800">{number(summary.results_total)}</b></p>
    </div>
  </div>;
}


function RouteTiles({ rows }: { rows: RouteRow[] }) {
  const sorted = rows.filter(row => row.cargo_count > 0).sort((a, b) => b.cargo_count - a.cargo_count).slice(0, 7);
  if (!sorted.length) return <NoData title="مسیر پرتکراری در این بازه ثبت نشده است" />;
  const max = Math.max(1, ...sorted.map(row => row.cargo_count));
  const width = 620, height = 270, left = 42, right = 10, top = 18, bottom = 65;
  const slot = (width-left-right)/sorted.length, barWidth = Math.min(48,slot*.58), chartHeight = height-top-bottom;
  return <div>
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="نمودار ستونی مسیرهای پرتکرار بار">
      {[0,.25,.5,.75,1].map(t=><g key={t}><line x1={left} x2={width-right} y1={top+chartHeight*t} y2={top+chartHeight*t} stroke="#E5EAF0" strokeDasharray="3 5"/><text x={left-8} y={top+chartHeight*t+4} textAnchor="end" fontSize="10" fill="#718096">{number(Math.round(max*(1-t)))}</text></g>)}
      {sorted.map((row,index)=>{
        const h=row.cargo_count/max*chartHeight, x=left+slot*index+(slot-barWidth)/2;
        return <g key={row.origin_city+row.destination_city}>
          <rect x={x} y={top+chartHeight-h} width={barWidth} height={h} rx="6" fill="#D97706"/>
          <text x={x+barWidth/2} y={top+chartHeight-h-7} textAnchor="middle" fontSize="10" fontWeight="700" fill="#7C2D12">{number(row.cargo_count)}</text>
          <text x={x+barWidth/2} y={height-38} textAnchor="middle" fontSize="10" fill="#475569">{row.origin_city}</text>
          <text x={x+barWidth/2} y={height-22} textAnchor="middle" fontSize="10" fill="#475569">به {row.destination_city}</text>
        </g>;
      })}
    </svg>
  </div>;
}


function PurchaseMatrix({ rows }: { rows: PurchaseRow[] }) {
  if (!rows.length) return <NoData title="خرید موفق اشتراکی در این بازه ثبت نشده است" />;
  const plans = [...new Set(rows.map(row => row.subscription_months))].sort((a,b)=>a-b);
  const roles = [{key:'driver',label:'راننده',color:'#0F766E'},{key:'shipper',label:'صاحب کالا',color:'#D97706'}] as const;
  const max = Math.max(1,...rows.map(row=>row.purchase_count));
  const width=560,height=270,left=38,right=12,top=22,bottom=42,slot=(width-left-right)/plans.length,chartHeight=height-top-bottom;
  const totalRevenue=rows.reduce((sum,row)=>sum+Number(row.revenue_toman),0);
  return <div>
    <div className="mb-3 flex flex-wrap gap-4 text-[10px] font-bold text-slate-600">{roles.map(role=><span key={role.key} className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm" style={{background:role.color}}/>{role.label}</span>)}</div>
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="نمودار میله‌ای گروهی خرید اشتراک به تفکیک مدت و نوع خریدار">
      {[0,.25,.5,.75,1].map(t=><g key={t}><line x1={left} x2={width-right} y1={top+chartHeight*t} y2={top+chartHeight*t} stroke="#E5EAF0" strokeDasharray="3 5"/><text x={left-8} y={top+chartHeight*t+4} textAnchor="end" fontSize="10" fill="#718096">{number(Math.round(max*(1-t)))}</text></g>)}
      {plans.map((plan,index)=>{
        const groupX=left+slot*index;
        return <g key={plan}>{roles.map((role,roleIndex)=>{
          const row=rows.find(item=>item.subscription_months===plan&&item.buyer_role===role.key);
          const value=row?.purchase_count||0, barWidth=Math.min(34,slot*.27), x=groupX+slot*.22+roleIndex*(barWidth+5), h=value/max*chartHeight;
          return <g key={role.key}><rect x={x} y={top+chartHeight-h} width={barWidth} height={h} rx="4" fill={role.color}/><text x={x+barWidth/2} y={top+chartHeight-h-6} textAnchor="middle" fontSize="10" fill="#334155">{number(value)}</text></g>;
        })}<text x={groupX+slot/2} y={height-15} textAnchor="middle" fontSize="11" fill="#475569">{number(plan)} ماهه</text></g>;
      })}
    </svg>
    <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">مجموع مبلغ خریدهای موفق: <b className="text-slate-800">{money(totalRevenue)}</b></p>
  </div>;
}


function PlanPodium({ rows }: { rows: PopularPlan[] }) {
  const sorted=[...rows].filter(row=>row.purchase_count>0).sort((a,b)=>a.subscription_months-b.subscription_months);
  if(!sorted.length)return <NoData title="رتبه‌بندی اشتراک‌ها هنوز داده‌ای ندارد"/>;
  const max=Math.max(1,...sorted.map(row=>row.purchase_count));
  const width=420,height=240,left=42,right=12,top=18,bottom=42,slot=(width-left-right)/sorted.length,chartHeight=height-top-bottom;
  return <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="نمودار ستونی تعداد خرید موفق بر اساس مدت اشتراک">
    {[0,.25,.5,.75,1].map(t=><g key={t}><line x1={left} x2={width-right} y1={top+chartHeight*t} y2={top+chartHeight*t} stroke="#E5EAF0" strokeDasharray="3 5"/><text x={left-8} y={top+chartHeight*t+4} textAnchor="end" fontSize="10" fill="#718096">{number(Math.round(max*(1-t)))}</text></g>)}
    {sorted.map((row,index)=>{const barWidth=Math.min(54,slot*.52),h=row.purchase_count/max*chartHeight,x=left+slot*index+(slot-barWidth)/2;return <g key={row.subscription_months}><rect x={x} y={top+chartHeight-h} width={barWidth} height={h} rx="6" fill={index===0?'#0E7490':'#0891B2'}/><text x={x+barWidth/2} y={top+chartHeight-h-7} textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">{number(row.purchase_count)}</text><text x={x+barWidth/2} y={height-14} textAnchor="middle" fontSize="11" fill="#475569">{number(row.subscription_months)} ماهه</text></g>})}
  </svg>;
}


function FunnelChart() {
  const stages = [
    { label: 'بار ثبت‌شده', value: 1200, color: '#0F766E' },
    { label: 'دریافت پیشنهاد', value: 840, color: '#0E7490' },
    { label: 'توافق انجام‌شده', value: 620, color: '#4F46E5' },
    { label: 'شروع حمل', value: 510, color: '#7C3AED' },
    { label: 'حمل تکمیل‌شده', value: 430, color: '#D97706' },
  ];
  const max = stages[0].value;
  const width = 520, height = 270, center = width / 2;
  const top = 12, segmentHeight = 43, gap = 5;
  return <div>
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="نمودار قیفی نمایشی تبدیل بار ثبت‌شده تا تکمیل حمل">
      {stages.map((stage, index) => {
        const upper = 390 * stages[index].value / max;
        const lower = index === stages.length - 1 ? upper * .88 : 390 * stages[index + 1].value / max;
        const y = top + index * (segmentHeight + gap);
        const points = [
          [center-upper/2,y], [center+upper/2,y],
          [center+lower/2,y+segmentHeight], [center-lower/2,y+segmentHeight]
        ].map(point => point.join(',')).join(' ');
        return <g key={stage.label}>
          <polygon points={points} fill={stage.color} opacity=".92" />
          <text x={center} y={y+18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">{stage.label}</text>
          <text x={center} y={y+33} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">{number(stage.value)}</text>
        </g>;
      })}
    </svg>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
      <span className="text-slate-500">نرخ تبدیل ثبت بار تا تکمیل حمل</span>
      <b className="text-slate-800">{number(Math.round(stages[stages.length-1].value / max * 100))}٪</b>
    </div>
    <p className="mt-2 text-[10px] font-bold text-amber-700">اعداد کاملاً نمایشی‌اند و هیچ ارتباطی با عملکرد واقعی LOGIRAN ندارند.</p>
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

    {isDemoMode && <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3 text-xs font-bold text-sky-900"><Database size={15} className="ml-2 inline"/> داده‌های نمایشی آزمایشگاهی؛ این اعداد واقعی نیستند و با اتصال گزارش زنده جایگزین می‌شوند.</div>}
    {accessBlocked && !isDemoMode && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"><ShieldAlert size={18} className="mb-2"/><b>اتصال زنده گزارش در این محیط فعال نیست.</b><p className="text-xs">برای نمایش گزارش واقعی باید نشست معتبر ادمین و اتصال امن گزارش‌گیری فعال باشد.</p></div>}
    {!accessBlocked && loading && <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><Activity size={18} className="animate-pulse" /> در حال دریافت آمار واقعی…</div>}
    {!accessBlocked && error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-900"><b>گزارش دریافت نشد</b><p className="text-xs">{error}</p></div>}
    {!accessBlocked && !loading && !error && !report && <NoData title="گزارشی برای نمایش دریافت نشده است" />}
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartPanel className="lg:col-span-8" title="روند چرخه بار و حمل" subtitle="تغییر روزانه ثبت بار، توافق، شروع حمل و لغو؛ مقادیر کل هر رویداد نیز پایین نمودار آمده است." source="private.analytics_events" formula="شمارش روزانه رویدادهای cargo.created، cargo.offer_accepted، shipment.created و cargo.cancelled.">
          {!hasReportData ? <NoData title="آمار واقعی بار و حمل در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <TimelineArea rows={operations.cargo_shipment_timeline || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-4" title="قیف تبدیل بار تا تکمیل حمل" subtitle="نمایش شکل قیف با داده نمونه؛ این اعداد فقط برای مشاهده ظاهر نمودار هستند." source="داده نمایشی آزمایشگاهی، نه منبع عملیاتی" formula="مقادیر نمونه ثابت برای نمایش مراحل ثبت بار، پیشنهاد، توافق، شروع حمل و تکمیل حمل؛ در گزارش واقعی جایگزین نمی‌شوند.">
          {isDemoMode ? <FunnelChart /> : <NoData title="داده واقعی قیف هنوز آماده نیست" detail="این نمودار فقط در حالت Demo با اعداد نمایشی نمایش داده می‌شود." />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-5" title="نقشه حرارتی فعالیت کاربران" subtitle="تراکم رویدادهای ثبت‌نام و استفاده در روزهای بازه انتخابی." source="private.analytics_events" formula="جمع رویدادهای account.registered، app.opened و app.session_started به تفکیک روز.">
          {!hasReportData ? <NoData title="آمار فعالیت کاربران در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <ActivityHeatmap rows={operations.account_activity_timeline || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-7" title="پرتکرارترین مسیرهای بار" subtitle="رتبه مسیرها بر اساس تعداد بار یکتا؛ این داده به‌تنهایی نماینده تقاضای جستجوی رانندگان نیست." source="private.cargo_route_snapshots" formula="شمارش آخرین نسخه snapshot هر cargo بر اساس مبدأ و مقصد؛ بدون GPS.">
          {!hasReportData ? <NoData title="آمار مسیرها در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <RouteTiles rows={operations.popular_routes || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-4" title="ترکیب مبدأهای بار" subtitle="سهم نسبی شهرهای پرتکرار از کل مبدأهای ثبت‌شده." source="private.cargo_route_snapshots" formula="تعداد cargo یکتا به تفکیک origin_city_key.">
          {!hasReportData ? <NoData title="آمار مبدأها در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <Treemap rows={operations.cargo_origins || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-4" title="توزیع مقصدهای بار" subtitle="سهم مقصدهای اصلی؛ حلقه مجموع بارهای شهرهای پرتکرار را نشان می‌دهد." source="private.cargo_route_snapshots" formula="تعداد cargo یکتا به تفکیک destination_city_key؛ شش مقصد نخست.">
          {!hasReportData ? <NoData title="آمار مقصدها در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations ? <DestinationDonut rows={operations.cargo_destinations || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-4" title="کیفیت جستجوی رانندگان" subtitle="تعداد جستجو، راننده یکتا، نتیجه صفر و سهم تکرار." source="private.analytics_events" formula="رویدادهای صریح driver.search_executed؛ تکرار = اجرا منهای راننده یکتا.">
          {!hasReportData ? <NoData title="آمار جستجو در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : operations?.driver_search_summary ? <SearchQuality summary={operations.driver_search_summary} /> : operations ? <NoData title="جستجوی راننده در این بازه ثبت نشده است" /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-7" title="خرید موفق اشتراک و مبلغ" subtitle="مقایسه تعداد خرید و مبلغ به تفکیک نوع خریدار و مدت اشتراک." source="private.subscription_purchases" formula="شمارش و جمع amount_toman؛ فقط پرداخت‌های تأییدشده و ثبت‌شده.">
          {!hasReportData ? <NoData title="آمار خرید اشتراک در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : finance ? <PurchaseMatrix rows={finance.successful_subscription_purchases || []} /> : <PermissionMessage />}
        </ChartPanel>

        <ChartPanel className="lg:col-span-5" title="محبوبیت مدت اشتراک" subtitle="رتبه‌بندی بر اساس تعداد خرید موفق، نه مبلغ فروش." source="private.subscription_purchases" formula="شمارش خریدهای موفق به تفکیک subscription_months.">
          {!hasReportData ? <NoData title="رتبه‌بندی اشتراک در این نشست در دسترس نیست" detail={accessBlocked ? "برای مشاهده داده واقعی، احراز هویت و اتصال امن گزارش‌گیری باید فعال باشد." : "در این بازه داده واقعی کافی دریافت نشده است."} /> : finance ? <PlanPodium rows={finance.popular_subscription_durations || []} /> : <PermissionMessage />}
        </ChartPanel>

        <UnavailableAnalysis title="عرضه در برابر تقاضای جستجوی مسیر" detail="رویداد جستجوی فعلی شهر جستجو را ثبت می‌کند، نه جفت مبدأ و مقصد؛ مقایسه عرضه و تقاضا برای مسیر یکسان تا افزودن داده معتبر مسیر جستجو غیرفعال می‌ماند." />
      </div>

    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"><div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-slate-500" /><div><h2 className="text-sm font-black text-slate-800">امنیت و حدود گزارش</h2><p className="mt-1 text-xs leading-6 text-slate-600">درخواست فقط با نشست معتبر Supabase ارسال می‌شود. Edge Function نقش حساب را بررسی می‌کند و read-model مجوز هر حوزه را مستقل می‌سنجد. کلید service_role هرگز به مرورگر ارسال نمی‌شود. اطلاعات فنی مانند latency، P95، خطا و Crash تا اتصال telemetry واقعی میزبان نمایش داده نمی‌شوند.</p></div></div></section>
  </div>;
}
