import { BarChart3, CircleDollarSign, FileSearch, ShieldCheck, Users, type LucideIcon } from 'lucide-react';

type PreviewSection =
  | 'overview' | 'drivers' | 'shippers' | 'cargos' | 'verification'
  | 'support' | 'finance' | 'analytics' | 'admins' | 'security';

type ChartKind = 'bar' | 'line' | 'donut';

type SectionConfig = {
  subtitle: string;
  metrics: string[];
  charts: { title: string; caption: string; kind: ChartKind; labels: string[] }[];
  tableTitle: string;
  columns: string[];
};

const configs: Record<PreviewSection, SectionConfig> = {
  overview: {
    subtitle: 'نمای کلی شاخص‌های اصلی سامانه؛ ساختار نمودارها آماده است و داده‌ها فعلاً صفر هستند.',
    metrics: ['رانندگان فعال', 'صاحبان کالای فعال', 'بارهای ثبت‌شده', 'حمل‌های تکمیل‌شده'],
    charts: [
      { title: 'روند ثبت بار و عضویت', caption: 'نمای روزانه · داده‌ای هنوز ثبت نشده', kind: 'line', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'وضعیت چرخه حمل', caption: 'توزیع وضعیت‌ها · بدون داده عملیاتی', kind: 'donut', labels: ['باز', 'در حال حمل', 'تکمیل‌شده'] },
      { title: 'فعالیت کاربران', caption: 'مقایسه راننده و صاحب کالا', kind: 'bar', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
    ],
    tableTitle: 'آخرین رویدادهای سامانه',
    columns: ['نوع رویداد', 'کاربر', 'بخش', 'زمان', 'وضعیت'],
  },
  drivers: {
    subtitle: 'ساختار مدیریت رانندگان؛ پروفایل، وضعیت عضویت، مدارک و شاخص‌های فعالیت.',
    metrics: ['کل رانندگان', 'رانندگان فعال', 'در انتظار احراز', 'خودروهای ثبت‌شده'],
    charts: [
      { title: 'روند عضویت رانندگان', caption: 'ثبت‌نام در بازه زمانی انتخابی', kind: 'line', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'وضعیت احراز هویت', caption: 'توزیع پرونده‌های رانندگان', kind: 'donut', labels: ['تأییدشده', 'در انتظار', 'نیازمند اصلاح'] },
    ],
    tableTitle: 'فهرست رانندگان',
    columns: ['نام راننده', 'شهر', 'نوع خودرو', 'وضعیت عضویت', 'وضعیت احراز'],
  },
  shippers: {
    subtitle: 'ساختار مدیریت صاحبان کالا؛ حساب‌ها، سازمان‌ها و سابقه اعلام بار.',
    metrics: ['کل صاحبان کالا', 'حساب‌های فعال', 'سازمان‌های ثبت‌شده', 'اعلام بارهای ثبت‌شده'],
    charts: [
      { title: 'روند عضویت صاحبان کالا', caption: 'ثبت‌نام در بازه زمانی انتخابی', kind: 'line', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'ترکیب حساب‌ها', caption: 'حساب شخصی و سازمانی', kind: 'donut', labels: ['شخصی', 'سازمانی'] },
    ],
    tableTitle: 'فهرست صاحبان کالا',
    columns: ['نام / سازمان', 'شهر', 'نوع حساب', 'تعداد بار', 'وضعیت'],
  },
  cargos: {
    subtitle: 'ساختار مدیریت بار و حمل؛ مسیر، پیشنهادها، توافق‌ها و وضعیت چرخه حمل.',
    metrics: ['بارهای باز', 'پیشنهادهای ثبت‌شده', 'حمل‌های فعال', 'حمل‌های تکمیل‌شده'],
    charts: [
      { title: 'روند اعلام بار', caption: 'تعداد بارهای ثبت‌شده در طول زمان', kind: 'bar', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'ترکیب وضعیت بارها', caption: 'نمای چرخه عمر بار', kind: 'donut', labels: ['باز', 'تخصیص‌یافته', 'در حال حمل', 'بسته'] },
    ],
    tableTitle: 'فهرست بارها و حمل‌ها',
    columns: ['شناسه بار', 'مبدأ', 'مقصد', 'صاحب کالا', 'وضعیت بار', 'وضعیت حمل'],
  },
  verification: {
    subtitle: 'ساختار صف احراز هویت؛ تفکیک مدارک، وضعیت بررسی و زمان رسیدگی.',
    metrics: ['کل پرونده‌ها', 'در انتظار بررسی', 'نیازمند اصلاح', 'تأییدشده'],
    charts: [
      { title: 'ورودی پرونده‌های احراز', caption: 'تعداد پرونده در بازه زمانی', kind: 'bar', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'وضعیت بررسی مدارک', caption: 'ترکیب پرونده‌های احراز هویت', kind: 'donut', labels: ['در انتظار', 'تأیید', 'اصلاح'] },
    ],
    tableTitle: 'صف پرونده‌های احراز هویت',
    columns: ['شناسه پرونده', 'نوع حساب', 'نوع مدرک', 'تاریخ ثبت', 'وضعیت بررسی'],
  },
  support: {
    subtitle: 'ساختار مرکز پشتیبانی؛ صف تیکت‌ها، اولویت، مسئول رسیدگی و زمان پاسخ.',
    metrics: ['کل تیکت‌ها', 'تیکت‌های باز', 'در انتظار پاسخ', 'حل‌شده'],
    charts: [
      { title: 'روند ایجاد تیکت', caption: 'تعداد تیکت‌های جدید', kind: 'line', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'توزیع اولویت تیکت‌ها', caption: 'سطح اهمیت پرونده‌ها', kind: 'donut', labels: ['عادی', 'زیاد', 'فوری'] },
    ],
    tableTitle: 'صف تیکت‌های پشتیبانی',
    columns: ['شناسه تیکت', 'موضوع', 'درخواست‌کننده', 'اولویت', 'مسئول', 'وضعیت'],
  },
  finance: {
    subtitle: 'ساختار مالی سامانه؛ دفترکل، تراکنش‌ها، تسویه‌ها و اشتراک‌ها. هیچ مبلغ نمونه‌ای درج نشده است.',
    metrics: ['جمع تراکنش‌ها', 'مبالغ دریافتی', 'مبالغ پرداختی', 'تسویه‌های در انتظار'],
    charts: [
      { title: 'روند ورودی و خروجی مالی', caption: 'مبالغ بر اساس دفترکل معتبر', kind: 'line', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'ترکیب تراکنش‌ها', caption: 'دسته‌بندی تراکنش‌های ثبت‌شده', kind: 'donut', labels: ['دریافت', 'پرداخت', 'کارمزد'] },
    ],
    tableTitle: 'دفتر تراکنش‌ها',
    columns: ['شناسه تراکنش', 'شرح', 'نوع', 'مبلغ', 'تاریخ', 'وضعیت'],
  },
  analytics: {
    subtitle: 'نمونه چیدمان گزارش‌ها و نمودارها؛ شاخص‌ها تا اتصال منابع معتبر روی صفر باقی می‌مانند.',
    metrics: ['کاربران جدید', 'بارهای جدید', 'نرخ تکمیل حمل', 'میانگین زمان رسیدگی'],
    charts: [
      { title: 'روند رشد سامانه', caption: 'کاربر جدید و بار جدید در بازه انتخابی', kind: 'line', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'عملکرد چرخه حمل', caption: 'توزیع مراحل چرخه حمل', kind: 'bar', labels: ['ثبت', 'پیشنهاد', 'توافق', 'بارگیری', 'تحویل'] },
      { title: 'سهم نقش‌های کاربری', caption: 'ترکیب حساب‌های فعال', kind: 'donut', labels: ['راننده', 'صاحب کالا'] },
    ],
    tableTitle: 'جدول شاخص‌های گزارش',
    columns: ['شاخص', 'مقدار فعلی', 'بازه قبل', 'تغییر', 'منبع داده'],
  },
  admins: {
    subtitle: 'ساختار مدیریت مدیران و مجوزها؛ نقش‌ها و دسترسی‌ها فقط پس از تعریف سیاست سروری فعال می‌شوند.',
    metrics: ['کل مدیران', 'مدیران فعال', 'نقش‌های تعریف‌شده', 'مجوزهای فعال'],
    charts: [
      { title: 'ترکیب نقش‌های مدیریتی', caption: 'تعداد اعضا در هر نقش', kind: 'donut', labels: ['مدیر ارشد', 'عملیات', 'پشتیبانی'] },
      { title: 'فعالیت مدیران', caption: 'رویدادهای مدیریتی ثبت‌شده', kind: 'bar', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
    ],
    tableTitle: 'فهرست مدیران و مجوزها',
    columns: ['مدیر', 'نقش', 'وضعیت عضویت', 'محدوده دسترسی', 'آخرین فعالیت'],
  },
  security: {
    subtitle: 'ساختار امنیت و ممیزی؛ نشست‌ها، رویدادهای حساس و تاریخچه قابل حسابرسی.',
    metrics: ['نشست‌های فعال', 'رویدادهای امنیتی', 'هشدارهای باز', 'تغییرات دسترسی'],
    charts: [
      { title: 'روند رویدادهای امنیتی', caption: 'رویدادهای ثبت‌شده در بازه زمانی', kind: 'line', labels: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] },
      { title: 'دسته‌بندی رویدادها', caption: 'تفکیک رویدادهای ممیزی', kind: 'donut', labels: ['ورود', 'مجوز', 'نشست', 'هشدار'] },
    ],
    tableTitle: 'تاریخچه ممیزی',
    columns: ['زمان', 'عامل', 'رویداد', 'منبع', 'نتیجه'],
  },
};

function ZeroChart({ title, caption, kind, labels }: SectionConfig['charts'][number]) {
  const x = labels.length > 1 ? labels.map((_, index) => 42 + (index * 520) / (labels.length - 1)) : [42];
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="font-black text-[#102E4B]">{title}</h3><p className="mt-1 text-xs text-slate-500">{caption}</p></div>
        <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-500">مقدار کل: ۰</span>
      </div>
      {kind === 'donut' ? (
        <div className="flex min-h-[190px] flex-wrap items-center justify-center gap-8 py-5">
          <div className="relative grid h-36 w-36 place-items-center">
            <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90" role="img" aria-label="نمودار حلقه‌ای با مقدار صفر">
              <circle cx="60" cy="60" r="43" fill="none" stroke="#E8EEF4" strokeWidth="16" />
            </svg>
            <div className="absolute text-center"><b className="block text-2xl text-[#102E4B]">۰</b><span className="text-[11px] text-slate-400">کل داده</span></div>
          </div>
          <div className="grid gap-3">
            {labels.map((label, index) => <div key={label} className="flex min-w-32 items-center gap-2 text-xs text-slate-600"><span className={`h-2.5 w-2.5 rounded-sm ${['bg-[#102E4B]', 'bg-[#47769B]', 'bg-[#91AFC5]', 'bg-[#C7D5E1]'][index % 4]}`} /><span className="flex-1">{label}</span><b className="tabular-nums text-slate-400">۰</b></div>)}
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex h-44">
            <div className="flex w-9 flex-col justify-between pb-7 text-[10px] text-slate-400"><span>۰</span><span>۰</span><span>۰</span><span>۰</span></div>
            <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="h-44 min-w-0 flex-1 overflow-visible" role="img" aria-label={kind === 'line' ? 'نمودار خطی با مقادیر صفر' : 'نمودار میله‌ای با مقادیر صفر'}>
              {[20, 58, 96, 134].map(y => <line key={y} x1="30" x2="580" y1={y} y2={y} stroke="#E8EEF4" strokeDasharray="4 5" />)}
              <line x1="30" x2="580" y1="134" y2="134" stroke="#CBD5E1" />
              {kind === 'line' ? (
                <>
                  <polyline points={x.map(px => `${px},134`).join(' ')} fill="none" stroke="#47769B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {x.map(px => <circle key={px} cx={px} cy="134" r="4" fill="#47769B" />)}
                </>
              ) : x.map(px => <rect key={px} x={px - 8} y="132" width="16" height="2" rx="1" fill="#47769B" />)}
            </svg>
          </div>
          <div className="mr-9 flex justify-between px-1 text-[10px] text-slate-400">{labels.map((label, index) => <span key={label + index}>{label}</span>)}</div>
        </div>
      )}
      <p className="mt-3 border-t border-slate-100 pt-3 text-[11px] text-slate-400">نمودار آماده اتصال به داده واقعی است؛ در این پیش‌نمایش همه سری‌ها صفر هستند.</p>
    </article>
  );
}

function EmptyTable({ title, columns }: { title: string; columns: string[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-black text-[#102E4B]">{title}</h3><p className="mt-1 text-xs text-slate-500">ساختار جدول آماده است؛ هیچ ردیف نمونه یا ساختگی درج نشده است.</p></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-right text-xs">
          <thead className="bg-slate-50 text-slate-500"><tr>{columns.map(column => <th key={column} className="whitespace-nowrap px-4 py-3 font-bold">{column}</th>)}</tr></thead>
          <tbody><tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">هنوز داده‌ای ثبت نشده است · ۰ ردیف</td></tr></tbody>
        </table>
      </div>
    </section>
  );
}

export function AdminSectionPreview({ section, title }: { section: PreviewSection; title: string }) {
  const config = configs[section];
  const icons: LucideIcon[] = [Users, ShieldCheck, BarChart3, CircleDollarSign];
  return (
    <div dir="rtl" className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-xs font-bold text-slate-400">پیش‌نمایش ساختار بخش</p><h3 className="mt-1 text-lg font-black text-[#102E4B]">{title}</h3><p className="mt-2 max-w-3xl text-sm leading-7 text-slate-500">{config.subtitle}</p></div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">بدون اتصال به داده واقعی</span>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {config.metrics.map((label, index) => {
          const Icon = icons[index];
          return <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-bold text-slate-500">{label}</p><Icon size={18} className="text-slate-300" /></div><p className="mt-4 text-3xl font-black tabular-nums text-[#102E4B]">۰</p><p className="mt-2 text-[11px] text-slate-400">مقدار فعلی · صفر</p></article>;
        })}
      </section>
      <section className="grid gap-5 xl:grid-cols-2">
        {config.charts.map(chart => <ZeroChart key={chart.title} {...chart} />)}
      </section>
      <EmptyTable title={config.tableTitle} columns={config.columns} />
      <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs leading-6 text-slate-500"><FileSearch size={16} className="shrink-0" /> این صفحه فقط چیدمان و اجزای خام را نشان می‌دهد؛ با اتصال منبع معتبر، داده‌های واقعی در همین ساختار نمایش داده خواهند شد.</div>
    </div>
  );
}
