import { useState } from 'react';
import { Activity, BarChart3, CalendarDays, Database, MapPin, Search, ShieldCheck, Truck, Users, Wallet } from 'lucide-react';

type RangeKey = 'today' | 'week' | 'month' | 'all' | 'custom';

type ReportCardProps = {
  title: string;
  category: string;
  description: string;
  source: string;
  formula: string;
  className?: string;
};

function ReportCard({ title, category, description, source, formula, className = '' }: ReportCardProps) {
  return (
    <section className={'min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_16px_rgba(13,44,84,.035)] sm:p-5 ' + className}>
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black text-slate-400">{category}</p>
          <h2 className="mt-1 text-base font-black text-[#173653] sm:text-lg">{title}</h2>
          <p className="mt-1 text-xs leading-6 text-slate-500">{description}</p>
        </div>
        <span className="shrink-0 rounded-xl bg-slate-50 p-2 text-slate-500"><BarChart3 size={18}/></span>
      </div>
      <div className="flex min-h-[150px] flex-col items-center justify-center px-3 py-6 text-center">
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400"><Database size={19}/></span>
        <p className="text-sm font-black text-slate-700">داده کافی موجود نیست</p>
        <p className="mt-1 max-w-sm text-[11px] leading-5 text-slate-500">پس از اتصال منبع معتبر و ثبت داده‌های واقعی، نمودار در همین کادر نمایش داده می‌شود.</p>
      </div>
      <div className="space-y-1.5 border-t border-slate-100 pt-3 text-[10px] leading-5 text-slate-500">
        <p><b className="text-slate-700">منبع داده:</b> {source}</p>
        <p><b className="text-slate-700">مبنای محاسبه:</b> {formula}</p>
      </div>
    </section>
  );
}

export default function AdminReportsPage() {
  const [range, setRange] = useState<RangeKey>('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const ranges: { id: RangeKey; label: string }[] = [
    { id: 'today', label: 'امروز' },
    { id: 'week', label: 'هفته' },
    { id: 'month', label: 'ماه' },
    { id: 'all', label: 'از ابتدا' },
    { id: 'custom', label: 'بازه دلخواه' },
  ];

  return (
    <div dir="rtl" className="min-w-0 space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black text-slate-400">تحلیل عملکرد شبکه</p>
          <h1 className="mt-1 text-xl font-black text-[#173653] sm:text-2xl">گزارش‌ها و نمودارهای عملکرد</h1>
          <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-500 sm:text-sm">
            همه نمودارهای مدیریتی در یک صفحه؛ هر کادر یک شاخص مشخص، منبع داده و فرمول محاسبه مستقل دارد.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
          <Database size={15}/> اتصال داده واقعی هنوز فعال نیست
        </span>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-800">
          <CalendarDays size={17}/> بازه زمانی مشترک همه نمودارها
        </div>
        <div className="flex flex-wrap gap-2">
          {ranges.map(item => (
            <button key={item.id} type="button" onClick={() => setRange(item.id)}
              className={'rounded-xl border px-3 py-2 text-xs font-bold transition ' +
                (range === item.id ? 'border-[#173653] bg-[#173653] text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50')}>
              {item.label}
            </button>
          ))}
        </div>
        {range === 'custom' && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-600">از تاریخ
              <input type="date" value={fromDate} onChange={event => setFromDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm"/>
            </label>
            <label className="text-xs font-bold text-slate-600">تا تاریخ
              <input type="date" value={toDate} onChange={event => setToDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-2.5 text-sm"/>
            </label>
          </div>
        )}
        <p className="mt-3 text-[10px] leading-5 text-slate-400">
          انتخاب بازه در حال حاضر فقط ساختار فیلتر صفحه را آماده می‌کند؛ تا اتصال سرویس گزارش‌گیری هیچ عددی به‌صورت آزمایشی به نمودارها تزریق نمی‌شود.
        </p>
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <ReportCard className="lg:col-span-7" category="بار و حمل" title="روند ثبت، توافق، لغو و حذف بار"
          description="جریان رویدادهای چرخه عمر بار و حمل در طول زمان؛ مستقل از وضعیت لحظه‌ای فهرست بارها."
          source="private.analytics_events"
          formula="تعداد رویدادهای cargo.created، cargo.offer_accepted، cargo.cancelled، cargo.deleted و رویدادهای حمل به تفکیک روز."/>
        <ReportCard className="lg:col-span-5" category="رشد کاربران" title="ثبت‌نام و بازگشت کاربران"
          description="تفکیک حساب‌های ثبت‌شده، بازدیدهای برنامه و نشست‌ها؛ این معیارها با هم یکی نیستند."
          source="رویدادهای account.registered، app.opened و app.session_started / app.session_ended"
          formula="ثبت‌نام = تعداد حساب‌های یکتا؛ بازدید = تعداد app.opened؛ کاربر بازگشتی = actor یکتا با بیش از یک روز فعالیت."/>
        <ReportCard className="lg:col-span-4" category="احراز هویت" title="ارسال و بررسی پرونده‌ها"
          description="روند ارسال مدارک و تصمیم‌های ثبت‌شده بازبین."
          source="رویدادهای identity.submitted و identity.reviewed"
          formula="تعداد ارسال و بررسی در بازه؛ میانگین زمان بررسی تا زمان ثبت submitted_at مستقل و معتبر فراهم نشود محاسبه نمی‌شود."/>
        <ReportCard className="lg:col-span-4" category="جغرافیای بار" title="مبدأهای پرتکرار"
          description="شهرها و استان‌هایی که بیشترین بار از آن‌ها ثبت شده است."
          source="private.cargo_route_snapshots و آخرین نسخه هر بار"
          formula="تعداد بارهای یکتا بر اساس city_key مبدأ؛ بدون مختصات و GPS."/>
        <ReportCard className="lg:col-span-4" category="جغرافیای بار" title="مقصدهای پرتکرار"
          description="شهرها و استان‌هایی که بیشترین بار به آن‌ها ارسال می‌شود."
          source="private.cargo_route_snapshots و آخرین نسخه هر بار"
          formula="تعداد بارهای یکتا بر اساس city_key مقصد؛ بدون مختصات و GPS."/>
        <ReportCard className="lg:col-span-6" category="جستجوی رانندگان" title="جستجو، راننده یکتا و جستجوی بی‌نتیجه"
          description="فقط جستجو یا نوسازی دستی که خود راننده انجام داده باشد."
          source="رویداد driver.search_executed"
          formula="تعداد اجرا، تعداد actor_user_id یکتا، تعداد result_count = 0؛ retry با idempotency حذف می‌شود."/>
        <ReportCard className="lg:col-span-6" category="عرضه و تقاضا" title="مسیرهای پرتکرار"
          description="مقایسه مسیرهای ثبت بار با جستجوهای ثبت‌شده در محدوده زمانی و نسخه کاتالوگ یکسان."
          source="cargo_route_snapshots در کنار driver.search_executed"
          formula="شمارش مسیر مبدأ-مقصد؛ مقایسه با جستجو فقط پس از تطبیق city_key و پنجره زمانی مشترک."/>
        <ReportCard className="lg:col-span-7" category="اشتراک و مالی" title="خرید موفق اشتراک و مبلغ آن"
          description="فقط خریدهای تأییدشده؛ هیچ شاخص بازپرداخت یا تراکنش ناموفق وجود ندارد."
          source="private.subscription_purchases"
          formula="تعداد خرید و جمع amount_toman به تفکیک مدت اشتراک و نقش خریدار."/>
        <ReportCard className="lg:col-span-5" category="اشتراک و مالی" title="محبوب‌ترین مدت اشتراک"
          description="رتبه‌بندی بر اساس تعداد خرید، نه مبلغ فروش."
          source="private.subscription_purchases"
          formula="تعداد خرید موفق برای subscription_months = 1، 2 یا 3؛ مرتب‌سازی نزولی بر اساس تعداد."/>
        <ReportCard className="lg:col-span-12" category="کیفیت داده و پوشش" title="پوشش منابع و آمادگی گزارش"
          description="نمایش وضعیت اتصال منبع، آخرین زمان دریافت داده و کفایت داده برای هر شاخص."
          source="گزارش سلامت pipeline و قرارداد داده هر منبع"
          formula="آخرین recorded_at معتبر، تعداد رکوردهای بازه و وضعیت اتصال؛ بدون ساخت عدد جایگزین."/>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-slate-500"/>
          <div>
            <h2 className="text-sm font-black text-slate-800">شاخص‌هایی که عمداً نمایش داده نمی‌شوند</h2>
            <p className="mt-1 text-xs leading-6 text-slate-600">
              آمار ترافیک زیرساخت، تأخیر API، P95، خطا و Crash فقط از telemetry واقعی میزبان و سرویس‌ها قابل گزارش است؛ از رویدادهای عادی اپ استنتاج نمی‌شود. اطلاعات مالی نیز فقط خرید موفق اشتراک را شامل می‌شود.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
