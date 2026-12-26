import { useMemo, useState } from 'react';
import { Activity, BarChart3, CalendarDays, Database, Eye, EyeOff, Info, ShieldCheck } from 'lucide-react';

type RangeKey = 'today' | 'week' | 'month' | 'all' | 'custom';
type Series = { name: string; color: string; values: number[] };
type ChartFrameProps = {
  title: string;
  eyebrow: string;
  description: string;
  source: string;
  formula: string;
  demo: boolean;
  className?: string;
  children: React.ReactNode;
};

const axis = '#dce5ee';
const muted = '#718096';

function ChartFrame({ title, eyebrow, description, source, formula, demo, className = '', children }: ChartFrameProps) {
  return (
    <section className={'min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_3px_18px_rgba(13,44,84,.045)] ' + className}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <p className="text-[10px] font-black tracking-wide text-slate-400">{eyebrow}</p>
          <h2 className="mt-1 text-base font-black text-[#173653] sm:text-lg">{title}</h2>
          <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-500">{description}</p>
        </div>
        {demo && <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[10px] font-black text-amber-800"><Activity size={12}/> داده نمایشی</span>}
      </div>
      <div className="min-w-0 px-3 py-4 sm:px-5 sm:py-5">
        {children}
      </div>
      <div className="grid gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[10px] leading-5 text-slate-500 sm:grid-cols-2 sm:px-5">
        <p><b className="text-slate-700">منبع:</b> {source}</p>
        <p><b className="text-slate-700">مبنای محاسبه:</b> {formula}</p>
      </div>
    </section>
  );
}

function EmptyChart({ title }: { title: string }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center">
      <Database size={25} className="text-slate-400"/>
      <p className="mt-3 text-sm font-black text-slate-700">داده واقعی برای «{title}» در دسترس نیست</p>
      <p className="mt-1 max-w-md text-xs leading-6 text-slate-500">حالت نمایش دادهٔ آزمایشی خاموش است. پس از اتصال سرویس مجاز گزارش‌گیری، نمودار با دادهٔ واقعی پر می‌شود.</p>
    </div>
  );
}

function Legend({ items }: { items: { name: string; color: string }[] }) {
  return <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2">{items.map(item => <span key={item.name} className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-600"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }}/>{item.name}</span>)}</div>;
}

function LineChart({ labels, series }: { labels: string[]; series: Series[] }) {
  const width = 720, height = 230, left = 38, right = 12, top = 12, bottom = 34;
  const max = Math.max(10, ...series.flatMap(s => s.values)) * 1.15;
  const x = (i: number) => left + i * (width - left - right) / Math.max(1, labels.length - 1);
  const y = (v: number) => top + (height - top - bottom) * (1 - v / max);
  return (
    <div className="min-w-0">
      <Legend items={series.map(s => ({ name: s.name, color: s.color }))}/>
      <svg viewBox={'0 0 ' + width + ' ' + height} role="img" aria-label="نمودار خطی روند شاخص‌ها" className="h-auto w-full overflow-visible">
        {[0, .25, .5, .75, 1].map(t => <g key={t}><line x1={left} x2={width-right} y1={top+(height-top-bottom)*t} y2={top+(height-top-bottom)*t} stroke={axis} strokeDasharray="3 5"/><text x={left-8} y={top+(height-top-bottom)*t+4} textAnchor="end" fontSize="10" fill={muted}>{Math.round(max*(1-t))}</text></g>)}
        {series.map(s => <g key={s.name}><polyline points={s.values.map((v,i)=>x(i)+','+y(v)).join(' ')} fill="none" stroke={s.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{s.values.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="white" stroke={s.color} strokeWidth="2"/>)}</g>)}
        {labels.map((label,i)=><text key={label} x={x(i)} y={height-8} textAnchor="middle" fontSize="10" fill={muted}>{label}</text>)}
      </svg>
    </div>
  );
}

function BarChart({ labels, series }: { labels: string[]; series: Series[] }) {
  const width = 640, height = 220, left = 38, right = 10, top = 12, bottom = 38;
  const max = Math.max(10, ...series.flatMap(s => s.values)) * 1.18;
  const group = (width-left-right)/labels.length;
  const barW = Math.min(24, group/(series.length+1));
  const y = (v: number) => top + (height-top-bottom)*(1-v/max);
  return (
    <div className="min-w-0">
      <Legend items={series.map(s=>({name:s.name,color:s.color}))}/>
      <svg viewBox={'0 0 '+width+' '+height} role="img" aria-label="نمودار ستونی مقایسه‌ای" className="h-auto w-full">
        {[0,.25,.5,.75,1].map(t=><g key={t}><line x1={left} x2={width-right} y1={top+(height-top-bottom)*t} y2={top+(height-top-bottom)*t} stroke={axis} strokeDasharray="3 5"/><text x={left-7} y={top+(height-top-bottom)*t+4} textAnchor="end" fontSize="10" fill={muted}>{Math.round(max*(1-t))}</text></g>)}
        {labels.map((label,i)=><g key={label}>{series.map((s,j)=>{const value=s.values[i]||0;const bx=left+i*group+group/2+(j-(series.length-1)/2)*barW-barW/2;return <rect key={s.name} x={bx} y={y(value)} width={barW-3} height={height-bottom-y(value)} rx="4" fill={s.color}/>})}<text x={left+i*group+group/2} y={height-10} textAnchor="middle" fontSize="10" fill={muted}>{label}</text></g>)}
      </svg>
    </div>
  );
}

function FunnelChart() {
  const steps = [{label:'ثبت بار',value:100,color:'#1d557e'},{label:'دریافت پیشنهاد',value:76,color:'#397aa3'},{label:'توافق',value:48,color:'#65a2bd'},{label:'شروع حمل',value:34,color:'#83b8c8'},{label:'تکمیل حمل',value:27,color:'#a2c9d2'}];
  return <div className="space-y-3 py-1">{steps.map((step,i)=><div key={step.label} className="grid grid-cols-[82px_1fr_34px] items-center gap-2"><span className="text-[11px] font-bold text-slate-600">{step.label}</span><div className="h-7 overflow-hidden rounded-md bg-slate-100"><div className="flex h-full items-center justify-end rounded-md px-2 text-[10px] font-black text-white" style={{width:step.value+'%',background:step.color}}>{step.value}%</div></div><span className="text-left text-[10px] tabular-nums text-slate-500">{step.value}</span></div>)}</div>;
}

function HorizontalBars({ rows, suffix = '' }: { rows: { label: string; value: number }[]; suffix?: string }) {
  const max = Math.max(1,...rows.map(row=>row.value));
  return <div className="space-y-3">{rows.map((row,i)=><div key={row.label} className="grid grid-cols-[minmax(75px,1fr)_2fr_48px] items-center gap-2"><span className="truncate text-[11px] font-bold text-slate-600">{row.label}</span><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#397aa3]" style={{width:(row.value/max*100)+'%'}}/></div><span className="text-left text-[10px] tabular-nums text-slate-500">{row.value.toLocaleString('fa-IR')}{suffix}</span></div>)}</div>;
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"><p className="text-[10px] font-bold text-slate-500">{label}</p><p className="mt-1 text-xl font-black tabular-nums text-[#173653]">{value}</p><p className="mt-1 text-[10px] text-slate-400">{note}</p></div>;
}

export default function AdminReportsPage() {
  const [range, setRange] = useState<RangeKey>('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [demoEnabled, setDemoEnabled] = useState(true);

  const ranges: { id: RangeKey; label: string }[] = [
    { id: 'today', label: 'امروز' }, { id: 'week', label: 'هفته' }, { id: 'month', label: 'ماه' },
    { id: 'all', label: 'از ابتدا' }, { id: 'custom', label: 'بازه دلخواه' },
  ];

  const demoNotice = useMemo(() => demoEnabled
    ? 'اعداد و نمودارهای قابل مشاهده در این صفحه صرفاً دادهٔ ساختگی برای ارزیابی چیدمان و نوع نمودار هستند؛ هیچ‌کدام آمار واقعی LOGIRAN نیستند.'
    : 'نمایش دادهٔ آزمایشی خاموش است؛ در حال حاضر منبع دادهٔ واقعی از طریق این رابط کاربری متصل نشده است.', [demoEnabled]);

  const trend: Series[] = [
    { name: 'ثبت بار', color: '#245b82', values: [18,24,21,34,31,43,48,42,57,62,58,74] },
    { name: 'توافق', color: '#4f9a91', values: [8,12,10,17,18,23,26,24,31,35,34,42] },
    { name: 'حمل آغازشده', color: '#d49b48', values: [5,7,8,11,12,15,18,17,21,25,24,30] },
    { name: 'لغو', color: '#bd7474', values: [2,3,2,4,3,5,4,6,5,7,6,8] },
  ];

  return (
    <div dir="rtl" className="min-w-0 space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black text-slate-400">تحلیل عملکرد شبکه</p>
          <h1 className="mt-1 text-xl font-black text-[#173653] sm:text-2xl">گزارش‌ها و نمودارهای عملکرد</h1>
          <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-500 sm:text-sm">نمای یکپارچه روند بار، فعالیت کاربران، جغرافیای مسیرها، جستجو و خرید اشتراک.</p>
        </div>
        <button type="button" onClick={()=>setDemoEnabled(v=>!v)} aria-pressed={demoEnabled}
          className={'inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-black transition '+(demoEnabled?'border-amber-300 bg-amber-50 text-amber-900':'border-slate-200 bg-white text-slate-600 hover:bg-slate-50')}>
          {demoEnabled?<Eye size={15}/>:<EyeOff size={15}/>}
          {demoEnabled?'داده نمایشی: روشن':'داده نمایشی: خاموش'}
        </button>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-800"><CalendarDays size={17}/> بازه زمانی مشترک همه نمودارها</div>
        <div className="flex flex-wrap gap-2">
          {ranges.map(item=><button key={item.id} type="button" onClick={()=>setRange(item.id)} className={'rounded-xl border px-3 py-2 text-xs font-bold transition '+(range===item.id?'border-[#173653] bg-[#173653] text-white':'border-slate-200 bg-white text-slate-600 hover:bg-slate-50')}>{item.label}</button>)}
        </div>
        {range==='custom'&&<div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-600">از تاریخ<input type="date" value={fromDate} onChange={e=>setFromDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm"/></label>
          <label className="text-xs font-bold text-slate-600">تا تاریخ<input type="date" value={toDate} onChange={e=>setToDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm"/></label>
        </div>}
        <p className="mt-3 text-[10px] leading-5 text-slate-400">فیلتر زمانی در نسخه فعلی روی دادهٔ نمایشی اعمال نمی‌شود؛ پس از اتصال endpoint مجاز گزارش‌گیری، همین بازه مبنای درخواست دادهٔ واقعی خواهد بود.</p>
      </section>

      <div className={'flex items-start gap-2 rounded-xl border px-4 py-3 text-xs leading-6 '+(demoEnabled?'border-amber-200 bg-amber-50 text-amber-950':'border-slate-200 bg-slate-50 text-slate-600')}>
        <Info size={16} className="mt-0.5 shrink-0"/>
        <p>{demoNotice}</p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartFrame className="lg:col-span-8" eyebrow="بار و حمل" title="روند ثبت بار و چرخه حمل" description="مقایسه روند ثبت بار، توافق، شروع حمل و لغو در طول دوره." source="رویدادهای معتبر چرخه عمر بار و حمل در private.analytics_events؛ در نسخه فعلی به UI متصل نیست." formula="شمارش رویدادهای روزانه cargo.created، cargo.offer_accepted، shipment.created و cargo.cancelled." demo={demoEnabled}>
          {demoEnabled?<LineChart labels={['۱','۲','۳','۴','۵','۶','۷','۸','۹','۱۰','۱۱','۱۲']} series={trend}/>:<EmptyChart title="روند بار و حمل"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-4" eyebrow="قیف عملیات" title="تبدیل بار تا تکمیل حمل" description="نمایش افت نسبی در مراحل اصلی چرخه عملیات." source="رویدادهای معتبر cargo و shipment؛ نیازمند تعریف cohort و اتصال منبع." formula="تعداد هر مرحله تقسیم بر تعداد ثبت بار در همان cohort؛ درصدها صرفاً نمونه‌اند." demo={demoEnabled}>
          {demoEnabled?<FunnelChart/>:<EmptyChart title="قیف عملیات"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-5" eyebrow="رشد کاربران" title="ثبت‌نام و فعالیت کاربران" description="تفکیک حساب جدید از بازشدن برنامه و شروع نشست." source="رویدادهای account.registered، app.opened و app.session_started." formula="شمارش رویداد و actor یکتا در هر روز؛ نشست با کاربر یکتا یکی نیست." demo={demoEnabled}>
          {demoEnabled?<BarChart labels={['هفته ۱','هفته ۲','هفته ۳','هفته ۴']} series={[{name:'ثبت‌نام',color:'#245b82',values:[42,58,51,76]},{name:'کاربر فعال',color:'#4f9a91',values:[110,138,129,174]}]}/>:<EmptyChart title="رشد و فعالیت کاربران"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-7" eyebrow="عرضه و تقاضا" title="مقایسه مسیرهای پرتکرار" description="مقایسه بارهای ثبت‌شده با جستجوهای صریح رانندگان برای مسیرهای یکسان." source="cargo_route_snapshots در کنار driver.search_executed؛ در قرارداد جستجو باید مبدأ و مقصد هم‌زمان موجود باشد." formula="تعداد بار یکتا در برابر جستجوی مسیر در بازه و نسخه کاتالوگ یکسان؛ نمونهٔ فعلی داده واقعی نیست." demo={demoEnabled}>
          {demoEnabled?<BarChart labels={['تهران–مشهد','تهران–اصفهان','کرج–تبریز','قم–بندرعباس']} series={[{name:'عرضه بار',color:'#245b82',values:[64,52,31,24]},{name:'تقاضای جستجو',color:'#d49b48',values:[92,68,44,38]}]}/>:<EmptyChart title="عرضه و تقاضای مسیرها"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-4" eyebrow="جغرافیای بار" title="مبدأهای پرتکرار" description="شهرهایی که بیشترین بار از آن‌ها ثبت شده است." source="آخرین نسخه private.cargo_route_snapshots برای هر cargo." formula="شمارش cargo یکتا بر اساس origin_city_key؛ بدون GPS." demo={demoEnabled}>
          {demoEnabled?<HorizontalBars rows={[{label:'تهران',value:184},{label:'اصفهان',value:126},{label:'مشهد',value:98},{label:'تبریز',value:76},{label:'شیراز',value:61}]}/>:<EmptyChart title="مبدأهای پرتکرار"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-4" eyebrow="جغرافیای بار" title="مقصدهای پرتکرار" description="شهرهایی که بیشترین بار به آن‌ها ارسال می‌شود." source="آخرین نسخه private.cargo_route_snapshots برای هر cargo." formula="شمارش cargo یکتا بر اساس destination_city_key؛ بدون GPS." demo={demoEnabled}>
          {demoEnabled?<HorizontalBars rows={[{label:'مشهد',value:153},{label:'تهران',value:137},{label:'بندرعباس',value:91},{label:'اصفهان',value:82},{label:'رشت',value:59}]}/>:<EmptyChart title="مقصدهای پرتکرار"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-4" eyebrow="جستجوی رانندگان" title="کیفیت جستجو" description="نمای کلی اجرای جستجوی دستی، راننده یکتا و جستجوی بی‌نتیجه." source="رویداد driver.search_executed پس از Search یا Pull-to-Refresh صریح." formula="تعداد اجرا، actor یکتا، تکرار مازاد بر اولین جستجوی هر راننده و result_count = 0؛ اعداد زیر نمونه‌اند." demo={demoEnabled}>
          {demoEnabled?<div className="grid grid-cols-2 gap-2"><Metric label="اجرای جستجو" value="۲٬۴۸۰" note="مجموع اجراها"/><Metric label="راننده یکتا" value="۱٬۳۲۰" note="actor متمایز"/><Metric label="اجرای تکراری" value="۱٬۱۶۰" note="مازاد بر اولین اجرا"/><Metric label="بدون نتیجه" value="۱۸۶" note="نتیجه صفر"/></div>:<EmptyChart title="کیفیت جستجوی رانندگان"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-7" eyebrow="اشتراک و مالی" title="خرید موفق اشتراک به تفکیک مدت" description="تعداد خرید و مبلغ خرید موفق؛ بدون بازپرداخت و تراکنش ناموفق." source="private.subscription_purchases پس از تأیید پرداخت سمت سرور." formula="تعداد خرید و جمع amount_toman به تفکیک subscription_months و buyer_role." demo={demoEnabled}>
          {demoEnabled?<BarChart labels={['۱ ماهه','۲ ماهه','۳ ماهه']} series={[{name:'راننده',color:'#245b82',values:[132,94,58]},{name:'صاحب کالا',color:'#4f9a91',values:[88,61,37]}]}/>:<EmptyChart title="خرید اشتراک"/>}
        </ChartFrame>

        <ChartFrame className="lg:col-span-5" eyebrow="محبوبیت اشتراک" title="محبوب‌ترین مدت اشتراک" description="رتبه‌بندی فقط بر اساس تعداد خرید موفق." source="private.subscription_purchases." formula="شمارش خرید موفق هر مدت اشتراک؛ مرتب‌سازی نزولی بر اساس تعداد، نه مبلغ فروش." demo={demoEnabled}>
          {demoEnabled?<HorizontalBars rows={[{label:'۱ ماهه',value:220},{label:'۲ ماهه',value:155},{label:'۳ ماهه',value:95}]} suffix=" خرید"/>:<EmptyChart title="محبوب‌ترین مدت اشتراک"/>}
        </ChartFrame>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-slate-500"/>
          <div>
            <h2 className="text-sm font-black text-slate-800">مرز داده و دسترسی</h2>
            <p className="mt-1 text-xs leading-6 text-slate-600">گزارش واقعی باید از endpoint سمت سرور با بررسی مجوز ادمین دریافت شود. تابع read-model فعلی فقط برای service_role مجاز است و نباید مستقیماً از مرورگر فراخوانی شود. telemetry ترافیک، تأخیر API، P95، خطا و Crash نیز فقط از منبع واقعی میزبان و سرویس‌ها قابل گزارش است؛ این شاخص‌ها از رویدادهای عادی اپ استنتاج نمی‌شوند.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
