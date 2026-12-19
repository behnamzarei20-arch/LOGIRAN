import { useState } from 'react';
import { AlertCircle, Plus, Search, ShieldCheck, Users, X } from 'lucide-react';

const permissions = [
  { id: 'drivers', label: 'مدیریت رانندگان' },
  { id: 'shippers', label: 'مدیریت صاحبان کالا' },
  { id: 'cargos', label: 'مدیریت بارها و حمل‌ها' },
  { id: 'verification', label: 'احراز هویت و مدارک' },
  { id: 'support', label: 'پشتیبانی و شکایات' },
  { id: 'finance', label: 'امور مالی و اشتراک‌ها' },
  { id: 'analytics', label: 'گزارش‌ها و تحلیل' },
  { id: 'content', label: 'مدیریت محتوا و اطلاع‌رسانی' },
  { id: 'settings', label: 'تنظیمات سامانه' },
  { id: 'audit', label: 'مشاهده سوابق ممیزی' },
];

export function AdminManagementPreview() {
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [title, setTitle] = useState('ادمین پشتیبانی');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(['support']);
  const [notice, setNotice] = useState('');

  const togglePermission = (id: string) => {
    setSelectedPermissions(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id]);
  };

  return (
    <section dir="rtl" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-slate-400">امنیت و کنترل دسترسی</p>
          <h2 className="mt-1 text-xl font-black text-[#173653]">مدیریت مدیران</h2>
          <p className="mt-2 text-sm text-slate-500">فهرست مدیران سامانه، عنوان سازمانی و محدوده مجوزهای هر مدیر.</p>
        </div>
        <button type="button" onClick={() => { setNotice(''); setFormOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-[#123B5D] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0D2E49]">
          <Plus size={17} /> افزودن مدیر
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-slate-500">تعداد کل مدیران</p><p className="mt-3 text-2xl font-black text-[#173653]">—</p><p className="mt-1 text-xs text-slate-400">تا اتصال منبع امن قابل شمارش نیست</p></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-slate-500">مدیران فعال</p><p className="mt-3 text-2xl font-black text-[#173653]">—</p><p className="mt-1 text-xs text-slate-400">وضعیت عضویت از سرور دریافت می‌شود</p></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-slate-500">مجوزهای تعریف‌شده</p><p className="mt-3 text-2xl font-black text-[#173653]">{new Intl.NumberFormat('fa-IR').format(permissions.length)}</p><p className="mt-1 text-xs text-slate-400">فهرست پیشنهادی رابط؛ نه مجوزهای فعال سرور</p></article>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
          <Search size={17} className="text-slate-400" />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="جستجو بر اساس نام، شماره یا عنوان مدیر" className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-black text-[#173653]">فهرست مدیران</h3>
          <p className="mt-1 text-xs text-slate-400">اطلاعات فقط پس از دریافت از سرویس دارای مجوز نمایش داده می‌شود.</p>
        </div>
        <div className="px-5 py-14 text-center">
          <Users size={32} className="mx-auto text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">اتصال فهرست مدیران هنوز پیاده‌سازی نشده است</p>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-slate-500">در حال حاضر RPC امن برای خواندن عضویت‌های نقش admin در دسترس این صفحه نیست. برای جلوگیری از نمایش فهرست ناقص یا اطلاعات ساختگی، ردیف آزمایشی نشان داده نمی‌شود.</p>
        </div>
      </div>

      {formOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/40 p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setFormOpen(false); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="admin-invite-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div><h3 id="admin-invite-title" className="text-lg font-black text-[#173653]">افزودن مدیر جدید</h3><p className="mt-1 text-xs leading-6 text-slate-500">تعریف مشخصات، عنوان و مجوزهای موردنیاز مدیر.</p></div>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="بستن" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18}/></button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-xs font-bold text-slate-600">نام و نام خانوادگی<input value={fullName} onChange={event => setFullName(event.target.value)} placeholder="نام مدیر" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-400" /></label>
            <label className="space-y-2 text-xs font-bold text-slate-600">شماره موبایل<input value={phone} onChange={event => setPhone(event.target.value)} inputMode="tel" placeholder="09xxxxxxxxx" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-left text-sm font-normal outline-none focus:border-blue-400" dir="ltr" /></label>
            <label className="space-y-2 text-xs font-bold text-slate-600 sm:col-span-2">عنوان نمایشی مدیر<input value={title} onChange={event => setTitle(event.target.value)} placeholder="مثلاً ادمین پشتیبانی" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-400" /></label>
          </div>
          <div className="mt-5">
            <div className="mb-3 flex items-center gap-2"><ShieldCheck size={17} className="text-blue-700"/><h4 className="text-sm font-black text-slate-700">محدوده دسترسی</h4></div>
            <div className="grid gap-2 sm:grid-cols-2">
              {permissions.map(item => <label key={item.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <input type="checkbox" checked={selectedPermissions.includes(item.id)} onChange={() => togglePermission(item.id)} className="h-4 w-4 accent-blue-700" />{item.label}
              </label>)}
            </div>
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-900">
            <AlertCircle size={17} className="mt-1 shrink-0" />
            <span>فرم و انتخاب مجوزها آماده شده، اما ایجاد حساب و اعطای نقش هنوز به سرویس امن سمت سرور متصل نیست. ثبت مدیر از سمت مرورگر انجام نمی‌شود تا امکان اعطای دسترسی غیرمجاز ایجاد نشود.</span>
          </div>
          {notice && <p role="status" className="mt-3 text-xs text-slate-600">{notice}</p>}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">بستن</button>
            <button type="button" disabled={!fullName.trim() || !phone.trim() || !title.trim() || selectedPermissions.length === 0} onClick={() => setNotice('اطلاعات فرم در این پیش‌نمایش ثبت یا ارسال نمی‌شود؛ اتصال سرویس امن در مرحله بعد انجام می‌شود.')} className="rounded-xl bg-slate-300 px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed">ثبت مدیر پس از اتصال سرویس</button>
          </div>
        </section>
      </div>}
    </section>
  );
}
