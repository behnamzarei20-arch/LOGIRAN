import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw, Search, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type DirectoryRole = 'driver' | 'shipper';
type ProfileStatus = 'active' | 'suspended' | 'pending';
type Membership = { role: DirectoryRole; status: 'active' | 'suspended' | 'revoked' };
type DirectoryUser = {
  id: string;
  full_name: string;
  city: string | null;
  status: ProfileStatus;
  created_at: string;
  memberships: Membership[];
};
type DirectoryResult = { items: DirectoryUser[]; total_count: number };

const PAGE_SIZE = 25;
const statusLabels: Record<ProfileStatus, string> = {
  active: 'فعال',
  suspended: 'تعلیق‌شده',
  pending: 'در انتظار',
};
const membershipLabels: Record<Membership['status'], string> = {
  active: 'عضویت فعال',
  suspended: 'عضویت معلق',
  revoked: 'عضویت لغوشده',
};
const fa = (value: number) => new Intl.NumberFormat('fa-IR').format(value);

export function AdminUserDirectory({ role }: { role: DirectoryRole }) {
  const [draftSearch, setDraftSearch] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ProfileStatus | 'all'>('all');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<DirectoryUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: requestError } = await supabase.rpc('admin_list_users', {
      p_search: search || null,
      p_role: role,
      p_status: status === 'all' ? null : status,
      p_limit: PAGE_SIZE,
      p_offset: page * PAGE_SIZE,
    });
    if (requestError) {
      setItems([]);
      setTotal(0);
      setError(requestError.code === '42501'
        ? 'دسترسی مشاهده فهرست کاربران برای این حساب مجاز نیست.'
        : 'دریافت فهرست کاربران انجام نشد. پس از بررسی دسترسی و اتصال دوباره تلاش کنید.');
      setLoading(false);
      return;
    }
    const result = data as DirectoryResult | null;
    setItems(Array.isArray(result?.items) ? result.items : []);
    const totalCount = result && Number.isInteger(result.total_count) ? result.total_count : 0;
    setTotal(totalCount);
    setLoading(false);
  }, [page, role, search, status]);

  useEffect(() => { void load(); }, [load]);

  const applySearch = () => {
    setPage(0);
    setSearch(draftSearch.trim());
  };
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const title = role === 'driver' ? 'مدیریت رانندگان' : 'مدیریت صاحبان کالا';
  const roleLabel = role === 'driver' ? 'راننده' : 'صاحب کالا';

  return (
    <section dir="rtl" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-[#102E4B]">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">فهرست حساب‌های واقعی با صفحه‌بندی سروری؛ این بخش در حال حاضر فقط‌خواندنی است.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
          {loading ? 'در حال دریافت...' : `${fa(total)} حساب`}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_auto_auto]">
          <label className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 px-3">
            <Search size={17} className="shrink-0 text-slate-400" />
            <input
              value={draftSearch}
              onChange={event => setDraftSearch(event.target.value)}
              onKeyDown={event => { if (event.key === 'Enter') applySearch(); }}
              placeholder="جست‌وجو بر اساس نام یا شهر"
              className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
          <select
            value={status}
            onChange={event => { setStatus(event.target.value as ProfileStatus | 'all'); setPage(0); }}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700"
            aria-label="فیلتر وضعیت حساب"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="suspended">تعلیق‌شده</option>
            <option value="pending">در انتظار</option>
          </select>
          <button type="button" onClick={applySearch} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102E4B] px-4 py-2 text-sm font-bold text-white">
            <Search size={16} /> جست‌وجو
          </button>
          <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-50">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> تازه‌سازی
          </button>
        </div>
      </div>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800"><AlertCircle size={18} className="mt-1 shrink-0" />{error}</div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">در حال دریافت اطلاعات کاربران از سرور...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={30} className="mx-auto text-slate-300" />
            <p className="mt-3 font-bold text-slate-700">حسابی با این مشخصات پیدا نشد.</p>
            <p className="mt-1 text-xs text-slate-400">فیلترها را تغییر دهید یا دوباره جست‌وجو کنید.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-right text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">کاربر</th>
                    <th className="px-5 py-4 font-bold">نقش</th>
                    <th className="px-5 py-4 font-bold">وضعیت حساب</th>
                    <th className="px-5 py-4 font-bold">تاریخ عضویت</th>
                    <th className="px-5 py-4 font-bold">شناسه</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map(user => {
                    const membership = user.memberships.find(item => item.role === role);
                    return (
                      <tr key={user.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <b className="block text-slate-800">{user.full_name || 'نام ثبت نشده'}</b>
                          <span className="mt-1 block text-xs text-slate-400">{user.city || 'شهر ثبت نشده'}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-600">{roleLabel} · {membership ? membershipLabels[membership.status] : 'عضویت نامشخص'}</td>
                        <td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{statusLabels[user.status]}</span></td>
                        <td className="px-5 py-4 text-slate-600">{new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(user.created_at))}</td>
                        <td className="px-5 py-4 font-mono text-xs text-slate-400" dir="ltr">{user.id.slice(0, 8)}…</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {items.map(user => {
                const membership = user.memberships.find(item => item.role === role);
                return (
                  <article key={user.id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div><b className="text-sm text-slate-800">{user.full_name || 'نام ثبت نشده'}</b><p className="mt-1 text-xs text-slate-500">{user.city || 'شهر ثبت نشده'}</p></div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{statusLabels[user.status]}</span>
                    </div>
                    <p className="text-xs text-slate-500">{roleLabel} · {membership ? membershipLabels[membership.status] : 'عضویت نامشخص'}</p>
                    <p className="font-mono text-[11px] text-slate-400" dir="ltr">{user.id}</p>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <span>صفحه {fa(page + 1)} از {fa(pageCount)}</span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page === 0 || loading} onClick={() => setPage(value => Math.max(0, value - 1))} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold disabled:opacity-40"><ChevronRight size={16} /> قبلی</button>
          <button type="button" disabled={page + 1 >= pageCount || loading} onClick={() => setPage(value => value + 1)} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold disabled:opacity-40">بعدی <ChevronLeft size={16} /></button>
        </div>
      </div>
      <p className="text-xs leading-6 text-slate-400">این صفحه شماره تماس، شناسه ملی، مدارک و اطلاعات مالی را دریافت نمی‌کند. تغییر وضعیت حساب و عضویت تا آماده‌شدن مجوزهای جزئی سمت سرور غیرفعال است.</p>
    </section>
  );
}
