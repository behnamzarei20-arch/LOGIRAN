import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertCircle, Bell, Building2, CheckCircle2, ChevronDown, ChevronLeft,
  ClipboardCheck, Cloud, CreditCard, Database, FileBarChart2, Gauge, HardDrive,
  KeyRound, LayoutDashboard, LifeBuoy, LogOut, Menu, Network, Package, Search,
  Server, Settings, ShieldCheck, Truck, Users, Wallet, Webhook, X, UserCircle,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { IdentityVerificationQueue } from '@/pages/admin/IdentityVerificationQueue';
import { AdminUserDirectory } from '@/pages/admin/AdminUserDirectory';
import { AdminCargoOperations } from '@/pages/admin/AdminCargoOperations';
import { AdminSectionPreview } from '@/pages/admin/AdminSectionPreview';
import { fetchIdentityVerificationQueueSummary } from '@/features/verification/identityVerificationApi';

type AdminSection =
  | 'overview' | 'drivers' | 'shippers' | 'cargos' | 'verification'
  | 'support' | 'finance' | 'analytics' | 'admins' | 'security'
  | 'network' | 'routes' | 'pricing' | 'apps' | 'features'
  | 'infrastructure' | 'compute' | 'storage' | 'database' | 'services'
  | 'integrations' | 'backups' | 'audit' | 'settings' | 'profile';

const navigation: { id: AdminSection; label: string; group: string; icon: typeof LayoutDashboard; description: string; status?: string }[] = [
  { id: 'overview', label: 'داشبورد کل', group: 'مرکز مدیریت', icon: LayoutDashboard, description: 'خلاصه وضعیت عملیاتی، محصول و زیرساخت LOGIRAN' },
  { id: 'drivers', label: 'رانندگان', group: 'کاربران و عملیات', icon: Truck, description: 'پرونده رانندگان، وضعیت حساب و فعالیت‌ها' },
  { id: 'shippers', label: 'صاحبان کالا و شرکت‌ها', group: 'کاربران و عملیات', icon: Building2, description: 'پرونده صاحبان کالا و سازمان‌ها' },
  { id: 'cargos', label: 'بارها، پیشنهادها و حمل‌ها', group: 'کاربران و عملیات', icon: Package, description: 'چرخه کامل اعلام بار تا تحویل' },
  { id: 'verification', label: 'احراز هویت و مدارک', group: 'کاربران و عملیات', icon: ClipboardCheck, description: 'صف بررسی مدارک و تصمیم‌های ثبت‌شده' },
  { id: 'support', label: 'پشتیبانی و شکایات', group: 'کاربران و عملیات', icon: LifeBuoy, description: 'تیکت‌ها، شکایات و رسیدگی به اختلاف‌ها', status: 'نیازمند اتصال سرویس' },
  { id: 'network', label: 'مدیریت شبکه حمل‌ونقل', group: 'شبکه و تنظیمات محصول', icon: Network, description: 'پیکربندی شبکه سراسری، مناطق و پوشش خدمات', status: 'نیازمند تکمیل' },
  { id: 'routes', label: 'شهرها، مسیرها و مسافت', group: 'شبکه و تنظیمات محصول', icon: Activity, description: 'شهرهای تحت پوشش، مسیرها و منبع محاسبه مسافت', status: 'نیازمند تکمیل' },
  { id: 'pricing', label: 'تعرفه‌ها و کمیسیون', group: 'شبکه و تنظیمات محصول', icon: Wallet, description: 'قواعد تعرفه، کمیسیون و هزینه خدمات', status: 'نیازمند اتصال دفترکل' },
  { id: 'apps', label: 'تنظیمات اپلیکیشن‌ها', group: 'شبکه و تنظیمات محصول', icon: Settings, description: 'تنظیمات اپ راننده و اپ صاحب کالا', status: 'نیازمند تکمیل' },
  { id: 'features', label: 'قابلیت‌ها و محدودیت‌ها', group: 'شبکه و تنظیمات محصول', icon: CheckCircle2, description: 'Feature flags، سیاست‌ها و قواعد محصول', status: 'نیازمند تکمیل' },
  { id: 'finance', label: 'تراکنش‌ها و امور مالی', group: 'مالی و گزارش‌ها', icon: CreditCard, description: 'تراکنش‌ها، کیف پول و گزارش‌های مالی', status: 'نیازمند اتصال دفترکل' },
  { id: 'analytics', label: 'گزارش‌ها و تحلیل', group: 'مالی و گزارش‌ها', icon: FileBarChart2, description: 'شاخص‌ها و گزارش‌های قابل اتکا', status: 'نیازمند تکمیل داده تحلیلی' },
  { id: 'infrastructure', label: 'نمای کلی زیرساخت', group: 'زیرساخت و سرویس‌ها', icon: Cloud, description: 'نمای یکپارچه وضعیت میزبانی و سرویس‌ها', status: 'نیازمند اتصال ارائه‌دهنده' },
  { id: 'compute', label: 'سرورها و منابع پردازشی', group: 'زیرساخت و سرویس‌ها', icon: Server, description: 'نوع سرور، CPU، RAM، ظرفیت و مصرف منابع', status: 'نیازمند اتصال ارائه‌دهنده' },
  { id: 'storage', label: 'فضای ذخیره‌سازی و فایل‌ها', group: 'زیرساخت و سرویس‌ها', icon: HardDrive, description: 'فضای فایل، ظرفیت، مصرف و سیاست نگهداری', status: 'نیازمند اتصال ارائه‌دهنده' },
  { id: 'database', label: 'پایگاه داده', group: 'زیرساخت و سرویس‌ها', icon: Database, description: 'PostgreSQL، Supabase، جداول، اتصالات و Migrationها', status: 'نیازمند اتصال امن' },
  { id: 'services', label: 'API و سرویس‌های پس‌زمینه', group: 'زیرساخت و سرویس‌ها', icon: Webhook, description: 'Edge Functions، APIها، صف‌ها و پردازش‌ها', status: 'نیازمند اتصال سرویس' },
  { id: 'integrations', label: 'شبکه، دامنه و یکپارچه‌سازی', group: 'زیرساخت و سرویس‌ها', icon: Network, description: 'DNS، دامنه، TLS و اتصال سرویس‌های بیرونی', status: 'نیازمند اتصال ارائه‌دهنده' },
  { id: 'backups', label: 'پشتیبان‌گیری و بازیابی', group: 'زیرساخت و سرویس‌ها', icon: HardDrive, description: 'نسخه‌های پشتیبان، بازیابی و آزمون بازگردانی', status: 'نیازمند اتصال ارائه‌دهنده' },
  { id: 'admins', label: 'مدیران و مجوزها', group: 'امنیت و کنترل', icon: KeyRound, description: 'حساب مدیران و مجوزهای جزئی', status: 'نیازمند تکمیل' },
  { id: 'security', label: 'امنیت و نشست‌ها', group: 'امنیت و کنترل', icon: ShieldCheck, description: 'سیاست‌های امنیتی، نشست‌ها و کنترل دسترسی', status: 'نیازمند تکمیل' },
  { id: 'audit', label: 'ممیزی و سوابق تغییرات', group: 'امنیت و کنترل', icon: ClipboardCheck, description: 'ردیابی عملیات حساس و تغییرات مدیریتی', status: 'نیازمند اتصال ممیزی' },
  { id: 'settings', label: 'تنظیمات عمومی سامانه', group: 'مدیریت حساب', icon: Settings, description: 'تنظیمات عمومی و ترجیحات مدیریتی' },
  { id: 'profile', label: 'پروفایل ادمین کل', group: 'مدیریت حساب', icon: UserCircle, description: 'اطلاعات حساب و تنظیمات شخصی مدیر کل' },
];

const sectionDetails: Partial<Record<AdminSection, { intro: string; items: string[] }>> = {
  support: { intro: 'مرکز رسیدگی به درخواست‌ها و مشکلات کاربران؛ اتصال عملیاتی این بخش پس از تثبیت مدل تیکت و مجوزهای سرور انجام می‌شود.', items: ['صندوق ورودی تیکت‌ها و شکایات', 'اولویت، مسئول رسیدگی و SLA', 'تاریخچه مکالمه و رویدادهای پرونده', 'ارجاع و بستن پرونده با ثبت دلیل'] },
  finance: { intro: 'نمای مالی باید مستقیماً از دفترکل و تراکنش‌های ثبت‌شده تغذیه شود؛ تا قبل از آماده‌شدن منبع معتبر، هیچ مبلغ یا موجودی نمایشی نشان داده نمی‌شود.', items: ['دفترکل و گردش تراکنش‌ها', 'کیف پول و مغایرت‌ها', 'کمیسیون و تسویه', 'اشتراک‌ها و پرداخت‌ها'] },
  analytics: { intro: 'گزارش‌ها فقط از داده‌های عملیاتی و رویدادهای ثبت‌شده ساخته می‌شوند؛ داده تاریخی حدسی یا نمونه وارد گزارش نمی‌شود.', items: ['قیف چرخه حمل', 'عرضه و تقاضا بر اساس منطقه و نوع خودرو', 'عملکرد مسیرها و شهرها', 'روند خطا، لغو و زمان رسیدگی'] },
  network: { intro: 'تنظیمات جغرافیایی و قواعد شبکه حمل‌ونقل در این بخش متمرکز می‌شود.', items: ['مناطق و شهرهای تحت پوشش', 'قواعد فعال‌سازی مسیرها', 'سیاست نمایش و جستجوی بار', 'وضعیت منابع مسافت'] },
  routes: { intro: 'مدیریت داده مرجع شهرها و مسافت جاده‌ای؛ مبنای فعلی محصول فاصله تقریبی مرکز شهر مبدأ تا مرکز شهر مقصد است.', items: ['فهرست شهرهای پشتیبانی‌شده', 'منبع و نسخه داده مسافت', 'بازبینی مسیرهای نامعتبر', 'گزارش پوشش و کیفیت داده'] },
  pricing: { intro: 'تغییرات مالی باید نسخه‌دار، قابل ممیزی و هماهنگ با منطق سرور باشند.', items: ['قواعد کمیسیون', 'تعرفه‌ها و هزینه خدمات', 'تاریخ اجرا و نسخه سیاست', 'گزارش اثر تغییرات'] },
  apps: { intro: 'کنترل تنظیمات محصول برای اپ راننده و اپ صاحب کالا.', items: ['تنظیمات تجربه راننده', 'تنظیمات تجربه صاحب کالا', 'نسخه‌های پشتیبانی‌شده', 'پیام‌ها و راهنمای داخل برنامه'] },
  features: { intro: 'مدیریت کنترل‌شده قابلیت‌ها و سیاست‌های محصول؛ هر تغییر باید سمت سرور نیز اعمال شود.', items: ['Feature flags', 'قواعد ثبت و ویرایش بار', 'محدودیت‌های نقش‌محور', 'سوابق انتشار و بازگشت'] },
  infrastructure: { intro: 'نمای واحد برای کنترل منابع میزبانی، پایگاه داده و سرویس‌های اجرایی. داده سلامت و ظرفیت فقط پس از اتصال رسمی به ارائه‌دهنده نمایش داده می‌شود.', items: ['ارائه‌دهنده و پلن میزبانی', 'سلامت سرویس‌ها و آخرین بررسی', 'مصرف CPU، RAM و Storage', 'هشدار ظرفیت، قطعی و هزینه'] },
  compute: { intro: 'کنترل سرورها و منابع پردازشی از طریق API رسمی ارائه‌دهنده؛ این صفحه در حال حاضر به زیرساخت متصل نیست و امکان تغییر سرور را ادعا نمی‌کند.', items: ['نوع ماشین و پلن سرور', 'vCPU و حافظه RAM', 'مصرف و ظرفیت باقیمانده', 'وضعیت استقرار و راه‌اندازی مجدد مجاز'] },
  storage: { intro: 'مدیریت ظرفیت ذخیره‌سازی و فایل‌ها با تفکیک فضای دیتابیس، فایل‌های کاربران و نسخه‌های پشتیبان.', items: ['حجم مصرف‌شده و ظرفیت کل', 'سیاست نگهداری فایل', 'فضای ذخیره‌سازی اشیا', 'هشدار نزدیک‌شدن به سقف ظرفیت'] },
  database: { intro: 'مدیریت مشاهده‌ای و کنترل‌شده PostgreSQL و Supabase. عملیات مخرب و Migration تولیدی خارج از این پیش‌نمایش و نیازمند مجوز جداگانه است.', items: ['وضعیت اتصال و سلامت دیتابیس', 'اندازه جداول و شاخص‌ها', 'اتصالات و مصرف منابع', 'وضعیت RLS و Migrationها'] },
  services: { intro: 'پایش APIها، Edge Functions و پردازش‌های پس‌زمینه؛ اقدام عملیاتی فقط پس از اتصال امن و تعریف مجوز انجام می‌شود.', items: ['وضعیت API و Edge Functions', 'صف‌ها و کارهای پس‌زمینه', 'خطاها و زمان پاسخ', 'نسخه و زمان آخرین استقرار'] },
  integrations: { intro: 'مدیریت اتصال سرویس‌های بیرونی و شبکه؛ مقادیر محرمانه به‌صورت آشکار نمایش داده نخواهند شد.', items: ['دامنه، DNS و TLS', 'کلیدهای API به‌شکل ماسک‌شده', 'وضعیت وب‌هوک‌ها', 'آزمون اتصال و تاریخچه خطا'] },
  backups: { intro: 'پشتیبان‌گیری و بازیابی باید قابل راستی‌آزمایی باشد؛ نمایش موفقیت بدون گزارش ارائه‌دهنده مجاز نیست.', items: ['زمان آخرین نسخه پشتیبان', 'سیاست نگهداری و چرخه عمر', 'آزمون بازیابی', 'گزارش عملیات و خطاها'] },
  admins: { intro: 'ادمین کل نمای کامل دارد؛ مدیران عملیاتی بعداً از همین ساختار و بر اساس مجوزهای سمت سرور محدود می‌شوند.', items: ['حساب‌ها و وضعیت عضویت مدیران', 'مجوزهای جزئی و دامنه دسترسی', 'انقضا و تعلیق دسترسی', 'تفکیک اختیار ریشه‌ای و بازیابی اضطراری'] },
  security: { intro: 'امنیت فقط با کنترل سمت سرور معتبر است؛ پنهان‌کردن گزینه‌های رابط کاربری به‌تنهایی مجوز محسوب نمی‌شود.', items: ['نشست‌ها و دستگاه‌های فعال', 'سیاست احراز هویت', 'وضعیت RLS و کنترل RPC', 'رخدادهای امنیتی و هشدارها'] },
  audit: { intro: 'تمام تغییرات حساس باید با هویت عامل، زمان، هدف و نتیجه عملیات ثبت و قابل پیگیری باشند.', items: ['تاریخچه عملیات مدیران', 'تغییرات تنظیمات حساس', 'رویدادهای دسترسی و امنیت', 'خروجی گزارش ممیزی'] },
  settings: { intro: 'تنظیمات عمومی سامانه و ترجیحات محیط مدیریت در یک محل نگهداری می‌شوند.', items: ['مشخصات و تنظیمات عمومی محصول', 'منطقه زمانی و قالب نمایش', 'تنظیمات اعلان مدیریتی', 'سیاست‌های نگهداری و نمایش'] },
};

export function AdminConsole({ previewMode = false }: { previewMode?: boolean }) {
  const { profile, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [menuQuery, setMenuQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['مرکز مدیریت', 'کاربران و عملیات']);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [verificationQueueCount, setVerificationQueueCount] = useState<number | null>(null);
  const [verificationQueueLoading, setVerificationQueueLoading] = useState(!previewMode);
  const [verificationQueueError, setVerificationQueueError] = useState(false);

  useEffect(() => {
    if (previewMode) return;
    let active = true;
    setVerificationQueueLoading(true);
    setVerificationQueueError(false);
    fetchIdentityVerificationQueueSummary()
      .then(count => { if (active) setVerificationQueueCount(count); })
      .catch(() => { if (active) { setVerificationQueueCount(null); setVerificationQueueError(true); } })
      .finally(() => { if (active) setVerificationQueueLoading(false); });
    return () => { active = false; };
  }, [previewMode]);

  const filteredNavigation = useMemo(
    () => navigation.filter(item => item.label.includes(menuQuery.trim()) || item.description.includes(menuQuery.trim())),
    [menuQuery],
  );
  const activeItem = navigation.find(item => item.id === activeSection) ?? navigation[0];
  const groups = [...new Set(navigation.map(item => item.group))];
  const visibleGroups = menuQuery.trim() ? groups.filter(group => filteredNavigation.some(item => item.group === group)) : groups;

  useEffect(() => {
    setExpandedGroups(current => current.includes(activeItem.group) ? current : [...current, activeItem.group]);
  }, [activeItem.group]);

  const toggleGroup = (group: string) => {
    setExpandedGroups(current => current.includes(group) ? current.filter(item => item !== group) : [...current, group]);
  };
  const selectSection = (section: AdminSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
  };
  const number = (value: number) => new Intl.NumberFormat('fa-IR').format(value);
  const previewSections = ['overview', 'drivers', 'shippers', 'cargos', 'verification', 'support', 'finance', 'analytics', 'admins', 'security'] as const;
  const isStaticPreviewSection = previewSections.includes(activeSection as (typeof previewSections)[number]);

  const Metric = ({ title, value, note, icon: Icon, tone = 'blue' }: {
    title: string; value: string; note: string; icon: typeof Users; tone?: 'blue' | 'green' | 'orange' | 'violet';
  }) => {
    const tones = {
      blue: 'bg-blue-50 text-blue-600',
      green: 'bg-emerald-50 text-emerald-600',
      orange: 'bg-orange-50 text-orange-600',
      violet: 'bg-violet-50 text-violet-600',
    };
    return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_12px_rgba(15,35,60,0.035)]">
      <div className="flex items-center justify-between gap-3"><p className="text-sm font-bold text-slate-600">{title}</p><span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon size={19}/></span></div>
      <p className="mt-4 text-3xl font-black tabular-nums text-[#142F4A]">{value}</p>
      <p className="mt-2 text-xs text-slate-400">{note}</p>
    </article>;
  };

  const EmptyChart = ({ title, description }: { title: string; description: string }) => (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_12px_rgba(15,35,60,0.035)]">
      <div className="flex items-center justify-between gap-3"><div><h3 className="font-black text-[#142F4A]">{title}</h3><p className="mt-1 text-xs text-slate-400">{description}</p></div><FileBarChart2 size={19} className="text-blue-600"/></div>
      <div className="mt-5 flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
        <Activity size={25} className="text-slate-300"/>
        <p className="mt-2 text-sm font-bold text-slate-500">هنوز داده قابل نمایش وجود ندارد</p>
        <p className="mt-1 text-xs text-slate-400">با ثبت و تجمیع رویدادهای واقعی، نمودار در این قسمت فعال می‌شود.</p>
      </div>
    </section>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F7FA] text-slate-800">
      {mobileMenuOpen && <button type="button" aria-label="بستن منو" className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 right-0 z-40 flex w-[286px] flex-col border-l border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#EAF2FB] text-[#1769AA]"><Truck size={24}/></div>
          <div><b className="block text-lg font-black tracking-tight text-[#125B98]">LOGIRAN</b><span className="text-[11px] text-slate-500">مدیریت کل سامانه</span></div>
          <button type="button" aria-label="بستن منو" onClick={() => setMobileMenuOpen(false)} className="mr-auto rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><X size={19}/></button>
        </div>
        {previewMode && <div className="mx-4 mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">پیش‌نمایش رابط؛ بدون اتصال به داده عملیاتی</div>}
        <div className="px-4 pb-2 pt-4">
          <label htmlFor="admin-menu-search" className="mb-2 block text-[11px] font-bold text-slate-500">جستجو در همه بخش‌ها</label>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3"><Search size={16} className="shrink-0 text-slate-400"/><input id="admin-menu-search" value={menuQuery} onChange={event => setMenuQuery(event.target.value)} placeholder="نام بخش..." className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"/></div>
        </div>
        <nav aria-label="منوی کامل مدیریت LOGIRAN" className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
          {visibleGroups.map(group => {
            const expanded = menuQuery.trim() ? true : expandedGroups.includes(group);
            const items = filteredNavigation.filter(item => item.group === group);
            return <section key={group} className="overflow-hidden rounded-xl">
              <button type="button" onClick={() => toggleGroup(group)} aria-expanded={expanded} className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-right text-xs font-black text-slate-600 transition hover:bg-slate-50">
                <span className="flex-1">{group}</span>
                <span className="text-[10px] font-semibold text-slate-400">{items.length}</span>
                <ChevronDown size={15} className={`transition-transform ${expanded ? 'rotate-180' : ''}`}/>
              </button>
              {expanded && <div className="mb-2 mr-2 space-y-0.5 border-r border-slate-100 pr-2">
                {items.map(item => { const Icon = item.icon; const selected = activeSection === item.id; return <button key={item.id} type="button" onClick={() => selectSection(item.id)} aria-current={selected ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-[13px] transition ${selected ? 'bg-[#EAF3FC] font-black text-[#1265A5]' : 'font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}><Icon size={16}/><span className="flex-1">{item.label}</span>{selected && <ChevronLeft size={15}/>}</button>; })}
              </div>}
            </section>;
          })}
          {filteredNavigation.length === 0 && <p className="px-3 py-5 text-sm text-slate-400">بخشی با این نام پیدا نشد.</p>}
        </nav>
        <button type="button" onClick={() => selectSection('profile')} className="flex items-center gap-3 border-t border-slate-100 p-4 text-right hover:bg-slate-50">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-500"><UserCircle size={21}/></span>
          <span className="min-w-0 flex-1"><b className="block truncate text-sm text-slate-700">{profile?.full_name || 'ادمین کل'}</b><span className="text-[11px] text-slate-400">پروفایل و حساب کاربری</span></span>
          <ChevronLeft size={16} className="text-slate-400"/>
        </button>
      </aside>

      <div className="min-h-screen lg:mr-[286px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur">
          <div className="flex min-h-[72px] items-center gap-3 px-4 sm:px-6 xl:px-8">
            <button type="button" aria-label="باز کردن منو" onClick={() => setMobileMenuOpen(true)} className="rounded-xl border border-slate-200 p-2.5 text-slate-600 lg:hidden"><Menu size={19}/></button>
            <div className="min-w-0 flex-1"><p className="text-[11px] text-slate-400">LOGIRAN / مدیریت کل</p><h1 className="mt-1 truncate text-base font-black text-[#173653] sm:text-lg">{activeItem.label}</h1></div>
            <div className="hidden max-w-[340px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 xl:flex"><Search size={17} className="text-slate-400"/><input aria-label="جستجوی سراسری" placeholder="جستجو در کاربران، بارها و تنظیمات..." className="h-10 min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"/></div>
            <div className="relative">
              <button type="button" aria-label="اعلان‌ها" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(value => !value)} className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"><Bell size={18}/><span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-slate-300"/></button>
              {notificationsOpen && <div className="absolute left-0 top-12 z-30 w-[min(300px,calc(100vw-32px))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"><b className="text-sm text-slate-800">مرکز اعلان‌ها</b><p className="mt-2 text-xs leading-6 text-slate-500">اعلان مدیریتی تا زمان اتصال سرویس، به‌صورت ساختگی نمایش داده نمی‌شود.</p></div>}
            </div>
            <button type="button" onClick={() => selectSection('profile')} className="flex items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-2 text-right hover:bg-slate-50"><UserCircle size={20} className="text-[#1769AA]"/><span className="hidden text-xs font-bold text-slate-700 sm:block">{profile?.full_name || 'ادمین کل'}</span><ChevronDown size={14} className="text-slate-400"/></button>
            {!previewMode && <button type="button" onClick={() => void signOut()} aria-label="خروج از حساب" className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"><LogOut size={17}/></button>}
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 xl:px-8 xl:py-7">
          {previewMode && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">نسخه پیش‌نمایش است؛ داده عملیاتی بارگذاری نمی‌شود و هیچ عملیات مدیریتی انجام نمی‌گیرد.</div>}
          {previewMode && isStaticPreviewSection ? <AdminSectionPreview section={activeSection as (typeof previewSections)[number]} title={activeItem.label}/> : activeSection === 'overview' ? <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold text-slate-400">مرکز کنترل LOGIRAN</p><h2 className="mt-1 text-xl font-black text-[#173653]">وضعیت کلی سامانه</h2></div><span className="text-xs text-slate-400">نمای ادمین کل · همه حوزه‌ها</span></div>
            <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
              <Metric title="رانندگان فعال" value="—" note="منبع آمار هنوز متصل نشده" icon={Truck} tone="blue"/>
              <Metric title="صاحبان کالای فعال" value="—" note="منبع آمار هنوز متصل نشده" icon={Building2} tone="violet"/>
              <Metric title="بارهای باز" value="—" note="منبع آمار هنوز متصل نشده" icon={Package} tone="orange"/>
              <Metric title="پرونده‌های احراز هویت" value={previewMode || verificationQueueLoading ? '—' : verificationQueueError ? '!' : number(verificationQueueCount ?? 0)} note={previewMode ? 'داده در پیش‌نمایش دریافت نمی‌شود' : verificationQueueLoading ? 'در حال دریافت از صف سرور' : verificationQueueError ? 'خطا در دریافت؛ وارد صف شوید' : 'آمار واقعی صف بررسی'} icon={ClipboardCheck} tone="green"/>
            </section>
            <section className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
              <EmptyChart title="روند اعلام بار و حمل" description="روند زمانی رویدادهای واقعی ثبت‌شده در شبکه"/>
              <EmptyChart title="ترکیب وضعیت حمل‌ها" description="توزیع حمل‌های باز، در جریان، تحویل‌شده و لغوشده"/>
            </section>
            <section className="grid gap-4 xl:grid-cols-3">
              <EmptyChart title="وضعیت کاربران" description="تفکیک راننده، صاحب کالا و حساب‌های سازمانی"/>
              <EmptyChart title="عملکرد مسیرها" description="مسیرهای پرتردد بر اساس داده واقعی حمل"/>
              <EmptyChart title="سلامت زیرساخت" description="وضعیت سرورها، دیتابیس و سرویس‌های متصل"/>
            </section>
            <section className="grid gap-4 xl:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><Gauge size={19} className="text-blue-600"/><h3 className="font-black text-[#173653]">دسترسی سریع به حوزه‌های مدیریتی</h3></div><div className="mt-4 grid gap-2 sm:grid-cols-2">{navigation.filter(item => !['overview','profile'].includes(item.id)).slice(0,8).map(item => {const Icon=item.icon;return <button key={item.id} onClick={()=>selectSection(item.id)} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-right hover:border-blue-200 hover:bg-blue-50/40"><Icon size={17} className="text-blue-600"/><span className="flex-1 text-xs font-bold text-slate-700">{item.label}</span><ChevronLeft size={14} className="text-slate-400"/></button>})}</div><button onClick={()=>setMenuQuery('')} className="mt-4 text-xs font-bold text-blue-700">مشاهده همه بخش‌ها در منوی اصلی</button></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><AlertCircle size={19} className="text-amber-600"/><h3 className="font-black text-[#173653]">وضعیت اتصال و آمادگی مدیریت</h3></div><p className="mt-3 text-sm leading-7 text-slate-500">منوها و حوزه‌های مدیریتی در ساختار پنل تعریف شده‌اند؛ اما هر اتصال زیرساختی، گزارش یا عملیات تا زمان پیاده‌سازی Backend و مجوز معتبر، غیرفعال و شفاف باقی می‌ماند.</p><div className="mt-4 space-y-2">{[{label:'صف احراز هویت',ready:!previewMode && !verificationQueueLoading && !verificationQueueError},{label:'مدیریت کاربران و بارها',ready:!previewMode},{label:'زیرساخت و منابع سرور',ready:false},{label:'پایگاه داده و سرویس‌ها',ready:false}].map(row=><div key={row.label} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5"><span className="text-xs font-semibold text-slate-600">{row.label}</span><span className={`text-[11px] font-bold ${row.ready?'text-emerald-700':'text-slate-400'}`}>{row.ready?'اتصال موجود':'در انتظار اتصال'}</span></div>)}</div></div>
            </section>
          </div> : activeSection === 'profile' ? <section className="max-w-4xl space-y-5">
            <div><p className="text-xs font-bold text-slate-400">مدیریت حساب</p><h2 className="mt-1 text-xl font-black text-[#173653]">پروفایل ادمین کل</h2><p className="mt-2 text-sm text-slate-500">مشخصات حسابی که با آن وارد پنل مدیریت شده‌اید.</p></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-4 border-b border-slate-100 pb-5"><span className="grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-blue-700"><UserCircle size={38}/></span><div><h3 className="text-lg font-black text-[#173653]">{profile?.full_name || 'نام ثبت‌شده در پروفایل'}</h3><p className="mt-1 text-xs text-slate-500">ادمین کل سامانه LOGIRAN</p></div></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-400">نام نمایشی</p><p className="mt-2 text-sm font-bold text-slate-700">{profile?.full_name || 'ثبت نشده'}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-400">نوع دسترسی</p><p className="mt-2 text-sm font-bold text-slate-700">مدیریت کل · بر اساس مجوز سرور</p></div></div><div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs leading-6 text-blue-900">ویرایش اطلاعات هویتی، تغییر رمز و مدیریت نشست‌ها تا اتصال امن به سرویس حساب کاربری از این صفحه قابل تغییر نیست؛ اطلاعات ساختگی یا قابل‌ویرایشِ بدون پشتوانه نمایش داده نمی‌شود.</div></div>
          </section> : !previewMode && (activeSection === 'drivers' || activeSection === 'shippers') ? <AdminUserDirectory role={activeSection === 'drivers' ? 'driver' : 'shipper'}/> : !previewMode && activeSection === 'cargos' ? <AdminCargoOperations/> : !previewMode && activeSection === 'verification' ? <IdentityVerificationQueue/> : <section className="space-y-5">
            <div><p className="text-xs font-bold text-slate-400">{activeItem.group}</p><h2 className="mt-1 text-xl font-black text-[#173653]">{activeItem.label}</h2><p className="mt-2 max-w-4xl text-sm leading-7 text-slate-500">{sectionDetails[activeSection]?.intro || activeItem.description}</p></div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{(sectionDetails[activeSection]?.items || ['فهرست و جستجوی اطلاعات','جزئیات و تاریخچه','تنظیمات و عملیات مجاز','گزارش و ممیزی']).map((item,index)=><div key={item} className="rounded-xl border border-slate-200 bg-white p-4"><span className="text-xs font-black text-blue-600">۰{index+1}</span><p className="mt-3 text-sm font-bold text-slate-700">{item}</p></div>)}</div>
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 sm:p-8"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500"><activeItem.icon size={20}/></span><div><h3 className="font-black text-[#173653]">اتصال عملیاتی این بخش هنوز تکمیل نشده است</h3><p className="mt-2 max-w-3xl text-sm leading-7 text-slate-500">{activeItem.status || 'برای فعال‌سازی، منبع داده، API سمت سرور و مجوزهای دسترسی باید پیاده‌سازی و آزمون شوند.'} این صفحه فعلاً ساختار و دامنه مسئولیت را مشخص می‌کند؛ هیچ منبع، مقدار یا عملیات غیرواقعی نمایش داده نمی‌شود.</p></div></div></div>
          </section>}
        </main>
        <footer className="mx-auto max-w-[1600px] px-4 pb-8 text-[11px] text-slate-400 sm:px-6 xl:px-8">LOGIRAN · پنل مدیریت کل · تمام عملیات حساس باید در سمت سرور مجوزسنجی و ممیزی شوند.</footer>
      </div>
    </div>
  );
}
