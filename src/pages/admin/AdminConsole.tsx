import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { IdentityVerificationQueue } from '@/pages/admin/IdentityVerificationQueue';
import { AdminUserDirectory } from '@/pages/admin/AdminUserDirectory';
import { AdminCargoOperations } from '@/pages/admin/AdminCargoOperations';
import { AdminSectionPreview } from '@/pages/admin/AdminSectionPreview';
import { fetchIdentityVerificationQueueSummary } from '@/features/verification/identityVerificationApi';

type AdminSection =
  | 'overview'
  | 'drivers'
  | 'shippers'
  | 'cargos'
  | 'verification'
  | 'support'
  | 'finance'
  | 'analytics'
  | 'admins'
  | 'security';

const navigation = [
  { id: 'overview' as const, label: 'نمای کلی', group: 'اصلی', icon: LayoutDashboard, description: 'نمای کلی پنل و مسیر دسترسی به بخش‌ها' },
  { id: 'drivers' as const, label: 'مدیریت رانندگان', group: 'کاربران و عملیات', icon: Truck, description: 'پرونده رانندگان، وضعیت حساب و فعالیت‌ها' },
  { id: 'shippers' as const, label: 'مدیریت صاحبان کالا', group: 'کاربران و عملیات', icon: Building2, description: 'پرونده صاحبان کالا و سازمان‌ها' },
  { id: 'cargos' as const, label: 'بارها و حمل', group: 'کاربران و عملیات', icon: Package, description: 'بارها، پیشنهادها، توافق‌ها و حمل‌های واقعی' },
  { id: 'verification' as const, label: 'احراز هویت و مدارک', group: 'بررسی و پشتیبانی', icon: ClipboardCheck, description: 'صف بررسی مدارک و تصمیم‌های ثبت‌شده' },
  { id: 'support' as const, label: 'پشتیبانی و تیکت‌ها', group: 'بررسی و پشتیبانی', icon: Users, description: 'پرونده‌های پشتیبانی و پیگیری کاربران' },
  { id: 'finance' as const, label: 'اشتراک و مالی', group: 'مدیریت سامانه', icon: CreditCard, description: 'تراکنش‌ها، اشتراک‌ها و هزینه‌های سامانه' },
  { id: 'analytics' as const, label: 'تحلیل و گزارش‌ها', group: 'مدیریت سامانه', icon: BarChart3, description: 'شاخص‌ها، روندها و گزارش‌های قابل بررسی' },
  { id: 'admins' as const, label: 'مدیران و مجوزها', group: 'امنیت و دسترسی', icon: ShieldCheck, description: 'حساب مدیران، نقش‌ها و مجوزهای جزئی' },
  { id: 'security' as const, label: 'امنیت و ممیزی', group: 'امنیت و دسترسی', icon: CheckCircle2, description: 'نشست‌ها، رویدادهای امنیتی و تاریخچه ممیزی' },
];

const comingSoon: Record<Exclude<AdminSection, 'overview' | 'verification'>, string> = {
  drivers: 'پرونده راننده، مدارک، خودروها، سوابق بار و حمل و فعالیت‌های ثبت‌شده در این بخش قرار می‌گیرد.',
  shippers: 'پرونده صاحب کالا، سازمان‌ها، بارهای ثبت‌شده، پیشنهادها، حمل‌ها و سوابق پشتیبانی در این بخش قرار می‌گیرد.',
  cargos: 'فهرست و جزئیات بار، پیشنهادها، توافق‌ها، حمل‌ها، لغوها و اختلاف‌ها به‌صورت یکپارچه در این بخش ساخته می‌شود.',
  support: 'پرونده پشتیبانی با کنترل دسترسی، احراز هویت تماس‌گیرنده، تاریخچه تماس و تیکت در این بخش پیاده‌سازی می‌شود.',
  finance: 'اطلاعات مالی فقط پس از اتصال دفترکل و تراکنش‌های واقعی نمایش داده می‌شود؛ هیچ مبلغ نمایشی یا ساختگی نشان داده نخواهد شد.',
  analytics: 'نمودارها پس از راه‌اندازی ثبت رویدادها و تجمیع داده‌های معتبر فعال می‌شوند؛ تاریخچه‌ای که ثبت نشده باشد ساخته نخواهد شد.',
  admins: 'دعوت مدیر، تعیین مجوزهای جزئی، انقضای دسترسی و پرونده فعالیت مدیران در این بخش توسعه می‌یابد.',
  security: 'مدیریت نشست‌ها، هشدارهای امنیتی، ممیزی غیرقابل‌ویرایش و مسیر بازیابی دسترسی در این بخش توسعه می‌یابد.',
};

export function AdminConsole({ previewMode = false }: { previewMode?: boolean }) {
  const { profile, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [menuQuery, setMenuQuery] = useState('');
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
      .then(count => {
        if (active) setVerificationQueueCount(count);
      })
      .catch(() => {
        if (active) {
          setVerificationQueueCount(null);
          setVerificationQueueError(true);
        }
      })
      .finally(() => {
        if (active) setVerificationQueueLoading(false);
      });

    return () => {
      active = false;
    };
  }, [previewMode]);

  const filteredNavigation = useMemo(
    () => navigation.filter(item => item.label.includes(menuQuery.trim())),
    [menuQuery],
  );
  const activeItem = navigation.find(item => item.id === activeSection) ?? navigation[0];
  const groups = [...new Set(filteredNavigation.map(item => item.group))];

  const selectSection = (section: AdminSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F3F6FA] text-slate-800">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="بستن منو"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 right-0 z-40 flex w-[280px] flex-col bg-[#102E4B] text-white shadow-xl transition-transform duration-200 lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#F59E0B] text-[#102E4B]">
            <ShieldCheck size={24} strokeWidth={2.5} />
          </span>
          <div>
            <b className="block text-lg font-black tracking-tight">LOGIRAN</b>
            <span className="text-xs text-slate-300">مرکز مدیریت سامانه</span>
          </div>
          <button type="button" aria-label="بستن منو" onClick={() => setMobileMenuOpen(false)} className="mr-auto rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden">
            <X size={19} />
          </button>
        </div>

        {previewMode && (
          <div className="mx-4 mt-4 rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-xs leading-6 text-amber-100">
            پیش‌نمایش طراحی؛ این نسخه به داده عملیاتی متصل نیست.
          </div>
        )}

        <div className="px-4 pb-2 pt-5">
          <label htmlFor="admin-menu-search" className="mb-2 block text-[11px] font-bold text-slate-400">جست‌وجو در منو</label>
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3">
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              id="admin-menu-search"
              value={menuQuery}
              onChange={event => setMenuQuery(event.target.value)}
              placeholder="نام بخش..."
              className="h-10 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <nav aria-label="منوی مدیریت" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {groups.map(group => (
            <div key={group}>
              <p className="mb-2 px-3 text-[10px] font-black tracking-wide text-slate-400">{group}</p>
              <div className="space-y-1">
                {filteredNavigation.filter(item => item.group === group).map(item => {
                  const Icon = item.icon;
                  const selected = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSection(item.id)}
                      aria-current={selected ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-right text-sm transition ${selected ? 'bg-white text-[#102E4B] shadow-sm' : 'text-slate-200 hover:bg-white/10'}`}
                    >
                      <Icon size={18} />
                      <span className="flex-1 font-bold">{item.label}</span>
                      {selected && <ChevronLeft size={16} />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {filteredNavigation.length === 0 && <p className="px-3 py-5 text-sm text-slate-300">بخشی با این نام پیدا نشد.</p>}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs font-bold text-slate-200">{previewMode ? 'حالت مشاهده' : (profile?.full_name || 'مدیر سامانه')}</p>
            <p className="mt-1 text-[11px] text-slate-400">{previewMode ? 'نسخه آزمایشی رابط کاربری' : 'حساب مدیر احراز‌شده'}</p>
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:mr-[280px]">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex min-h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button type="button" aria-label="باز کردن منو" onClick={() => setMobileMenuOpen(true)} className="rounded-xl border border-slate-200 p-2.5 text-slate-700 lg:hidden">
              <Menu size={19} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-slate-500">لوجیران / پنل مدیریت</p>
              <h1 className="mt-1 truncate text-base font-black text-[#102E4B] sm:text-lg">{activeItem.label}</h1>
            </div>
            {previewMode && <span className="hidden rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 sm:inline-flex">پیش‌نمایش</span>}
            <div className="relative">
              <button
                type="button"
                aria-label="اعلان‌ها"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen(value => !value)}
                className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
              >
                <Bell size={19} />
                <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-slate-300" />
              </button>
              {notificationsOpen && (
                <div className="absolute left-0 top-12 z-30 w-[min(300px,calc(100vw-32px))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <b className="text-sm text-slate-800">مرکز اعلان‌ها</b>
                  <p className="mt-2 text-xs leading-6 text-slate-500">مرکز اعلان مدیریتی هنوز به سرویس واقعی متصل نشده است؛ اعلان ساختگی نمایش داده نمی‌شود.</p>
                </div>
              )}
            </div>
            {!previewMode && (
              <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                <LogOut size={16} />
                <span className="hidden sm:inline">خروج</span>
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {previewMode && (
            <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 sm:flex-row sm:items-center">
              <span className="font-black">نسخه آزمایشی طراحی</span>
              <span className="text-amber-900/80">این پیش‌نمایش به داده عملیاتی متصل نیست و هیچ پرونده واقعی را بارگذاری نمی‌کند.</span>
            </div>
          )}

          <div className="mb-6">
            <p className="text-sm font-bold text-slate-500">مرکز کنترل و عملیات</p>
            <h2 className="mt-1 text-2xl font-black text-[#102E4B]">{activeItem.label}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-500">{activeItem.description}</p>
          </div>

          {previewMode ? (
            <AdminSectionPreview section={activeSection} title={activeItem.label} />
          ) : activeSection === 'overview' ? (
            <div className="space-y-6">
              <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {[
                  { label: 'رانندگان فعال', note: 'پس از اتصال داده کاربران' },
                  { label: 'صاحبان کالای فعال', note: 'پس از اتصال داده کاربران' },
                  { label: 'بارهای باز', note: 'پس از اتصال منبع معتبر بارها' },
                ].map(item => (
                  <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-bold text-slate-500">{item.label}</p>
                    <p className="mt-4 text-3xl font-black tracking-tight text-slate-300">—</p>
                    <p className="mt-2 text-xs text-slate-400">{item.note}</p>
                  </article>
                ))}
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-bold text-slate-500">پرونده‌های احراز هویت</p>
                  <p
                    className={`mt-4 text-3xl font-black tracking-tight ${verificationQueueCount === null ? 'text-slate-300' : 'text-[#102E4B]'}`}
                    aria-live="polite"
                  >
                    {previewMode || verificationQueueLoading
                      ? '—'
                      : verificationQueueError
                        ? '!'
                        : new Intl.NumberFormat('fa-IR').format(verificationQueueCount ?? 0)}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    {previewMode
                      ? 'در پیش‌نمایش داده عملیاتی دریافت نمی‌شود'
                      : verificationQueueLoading
                        ? 'در حال دریافت از صف سرور...'
                        : verificationQueueError
                          ? 'دریافت آمار ناموفق بود؛ برای بررسی وارد صف شوید'
                          : 'پرونده‌های باز در صف واقعی احراز هویت'}
                  </p>
                  {!previewMode && (
                    <button
                      type="button"
                      onClick={() => selectSection('verification')}
                      className="mt-3 text-xs font-bold text-[#234B6D] underline underline-offset-4"
                    >
                      مشاهده صف احراز هویت
                    </button>
                  )}
                </article>
              </section>

              <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-black text-[#102E4B]">دسترسی سریع</h3>
                      <p className="mt-1 text-xs text-slate-500">انتخاب بخش برای مشاهده وضعیت و امکانات آن</p>
                    </div>
                    <LayoutDashboard size={20} className="text-slate-400" />
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {navigation.filter(item => item.id !== 'overview').slice(0, 6).map(item => {
                      const Icon = item.icon;
                      return (
                        <button key={item.id} type="button" onClick={() => selectSection(item.id)} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-right transition hover:border-[#9BB5CC] hover:bg-slate-50">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EAF1F7] text-[#234B6D]"><Icon size={19} /></span>
                          <span className="min-w-0 flex-1">
                            <b className="block text-sm text-slate-800">{item.label}</b>
                            <span className="mt-1 block text-xs text-slate-400">مشاهده بخش</span>
                          </span>
                          <ChevronLeft size={16} className="text-slate-400" />
                        </button>
                      );
                    })}
                  </div>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={20} className="text-[#234B6D]" />
                    <h3 className="font-black text-[#102E4B]">وضعیت اتصال داده</h3>
                  </div>
                  <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                    <p className="text-sm font-bold text-slate-700">آمار کل سامانه هنوز نمایش داده نمی‌شود</p>
                    <p className="mt-2 text-xs leading-6 text-slate-500">تا زمانی که منبع داده، تعریف شاخص و مجوز دسترسی هر بخش تأیید نشده باشد، عدد یا نمودار حدسی در داشبورد قرار نمی‌گیرد.</p>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>صف بررسی هویت، بخش عملیاتی موجود پنل است.</span>
                  </div>
                </article>
              </section>
            </div>
          ) : activeSection === 'drivers' || activeSection === 'shippers' ? (
            previewMode ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <Users size={22} className="text-[#234B6D]" />
                  <h3 className="font-black text-[#102E4B]">{activeSection === 'drivers' ? 'مدیریت رانندگان' : 'مدیریت صاحبان کالا'}</h3>
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-500">پیش‌نمایش به داده کاربران متصل نیست. فهرست واقعی فقط پس از ورود مدیر مجاز از RPC سمت سرور دریافت می‌شود.</p>
              </section>
            ) : (
              <AdminUserDirectory role={activeSection === 'drivers' ? 'driver' : 'shipper'} />
            )
          ) : activeSection === 'cargos' ? (
            previewMode ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <Package size={22} className="text-[#234B6D]" />
                  <h3 className="font-black text-[#102E4B]">مدیریت بارها و حمل‌ها</h3>
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-500">پیش‌نمایش به داده بارها و حمل‌ها متصل نیست. اطلاعات واقعی فقط پس از ورود مدیر مجاز دریافت می‌شود.</p>
              </section>
            ) : (
              <AdminCargoOperations />
            )
          ) : activeSection === 'verification' ? (
            previewMode ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <ClipboardCheck size={22} className="text-[#234B6D]" />
                  <h3 className="font-black text-[#102E4B]">صف احراز هویت</h3>
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-500">صف واقعی فقط پس از ورود مدیر مجاز و دریافت داده از سرور نمایش داده می‌شود. در این پیش‌نمایش هیچ پرونده یا مدرک شخصی بارگذاری نشده است.</p>
              </section>
            ) : (
              <IdentityVerificationQueue />
            )
          ) : (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1F7] text-[#234B6D]">
                {(() => { const Icon = activeItem.icon; return <Icon size={23} />; })()}
              </div>
              <h3 className="mt-5 text-lg font-black text-[#102E4B]">{activeItem.label}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500">{comingSoon[activeSection]}</p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                هنوز فعال نشده؛ داده یا عملیات ساختگی نمایش داده نمی‌شود.
              </div>
            </section>
          )}
        </main>

        <footer className="mx-auto max-w-[1500px] px-4 pb-8 text-xs text-slate-400 sm:px-6 lg:px-8">
          LOGIRAN · پنل مدیریت مستقل · دسترسی‌ها و داده‌ها باید از سمت سرور کنترل شوند.
        </footer>
      </div>
    </div>
  );
}
