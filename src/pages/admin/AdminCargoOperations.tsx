import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, Package, RefreshCw, Search, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type CargoStatus = 'open' | 'assigned' | 'in_transit' | 'delivered' | 'completed' | 'cancelled' | 'expired';
type ShipmentStatus = 'created' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'completed' | 'cancelled';
type CargoRow = {
  id: string;
  shipper_id: string;
  title: string;
  origin_city: string;
  destination_city: string;
  weight_kg: number;
  road_distance_km: number | null;
  status: CargoStatus;
  created_at: string;
};
type ShipmentRow = {
  cargo_id: string;
  driver_id: string;
  status: ShipmentStatus;
};
type ProfileRow = { id: string; full_name: string };
type CargoStatusFilter = CargoStatus | 'all';

const PAGE_SIZE = 25;
const cargoStatusLabels: Record<CargoStatus, string> = {
  open: 'باز',
  assigned: 'راننده انتخاب‌شده',
  in_transit: 'در حال حمل',
  delivered: 'تحویل‌شده',
  completed: 'تکمیل‌شده',
  cancelled: 'لغوشده',
  expired: 'منقضی',
};
const shipmentStatusLabels: Record<ShipmentStatus, string> = {
  created: 'ایجادشده',
  accepted: 'پذیرفته‌شده',
  picked_up: 'بارگیری‌شده',
  in_transit: 'در مسیر',
  delivered: 'تحویل راننده',
  completed: 'تأیید نهایی صاحب کالا',
  cancelled: 'لغوشده',
};
const fa = (value: number) => new Intl.NumberFormat('fa-IR').format(value);
const dateLabel = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(date);
};

export function AdminCargoOperations() {
  const [draftSearch, setDraftSearch] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CargoStatusFilter>('all');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<CargoRow[]>([]);
  const [shipments, setShipments] = useState<Record<string, ShipmentRow>>({});
  const [profiles, setProfiles] = useState<Record<string, string>>({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError('');

    let query = supabase
      .from('cargo')
      .select('id,shipper_id,title,origin_city,destination_city,weight_kg,road_distance_km,status,created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

    if (status !== 'all') query = query.eq('status', status);
    if (search) {
      const term = search.replace(/[^\p{L}\p{N}\s-]/gu, ' ').trim().replace(/\s+/g, ' ');
      if (term) {
        query = query.or(`title.ilike.%${term}%,origin_city.ilike.%${term}%,destination_city.ilike.%${term}%`);
      }
    }

    const { data: cargoData, error: cargoError, count } = await query;
    if (currentRequest !== requestId.current) return;
    if (cargoError) {
      setItems([]);
      setShipments({});
      setProfiles({});
      setTotal(0);
      setError(cargoError.code === '42501'
        ? 'دسترسی مشاهده بارها و حمل‌ها برای این حساب مجاز نیست.'
        : 'دریافت اطلاعات بارها انجام نشد. اتصال و مجوزهای مدیر را بررسی کنید.');
      setLoading(false);
      return;
    }

    const rows = (cargoData ?? []) as CargoRow[];
    const cargoIds = rows.map(item => item.id);
    const userIds = [...new Set(rows.map(item => item.shipper_id))];
    let shipmentRows: ShipmentRow[] = [];
    let profileRows: ProfileRow[] = [];

    if (cargoIds.length) {
      const { data, error: requestError } = await supabase
        .from('shipments')
        .select('cargo_id,driver_id,status')
        .in('cargo_id', cargoIds);
      if (requestError) {
        if (currentRequest !== requestId.current) return;
        setItems([]);
        setShipments({});
        setProfiles({});
        setTotal(0);
        setError('فهرست بارها دریافت شد، اما وضعیت حمل‌ها قابل دریافت نیست. دسترسی مدیر را بررسی کنید.');
        setLoading(false);
        return;
      }
      shipmentRows = (data ?? []) as ShipmentRow[];
      shipmentRows.forEach(item => userIds.push(item.driver_id));
    }

    if (userIds.length) {
      const { data, error: requestError } = await supabase
        .from('profiles')
        .select('id,full_name')
        .in('id', [...new Set(userIds)]);
      if (requestError) {
        if (currentRequest !== requestId.current) return;
        setItems([]);
        setShipments({});
        setProfiles({});
        setTotal(0);
        setError('اطلاعات پایه طرفین حمل قابل دریافت نیست. دسترسی مدیر را بررسی کنید.');
        setLoading(false);
        return;
      }
      profileRows = (data ?? []) as ProfileRow[];
    }

    if (currentRequest !== requestId.current) return;
    setItems(rows);
    setTotal(count ?? 0);
    setShipments(Object.fromEntries(shipmentRows.map(item => [item.cargo_id, item])));
    setProfiles(Object.fromEntries(profileRows.map(item => [item.id, item.full_name || 'نام ثبت نشده'])));
    setLoading(false);
  }, [page, search, status]);

  useEffect(() => {
    void load();
    return () => { requestId.current += 1; };
  }, [load]);

  const applySearch = () => {
    setPage(0);
    setSearch(draftSearch.trim());
  };
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section dir="rtl" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-[#102E4B]">مدیریت بارها و حمل‌ها</h2>
          <p className="mt-1 text-sm text-slate-500">نمای فهرست عملیاتی بارها و وضعیت حمل مرتبط؛ این بخش فقط‌خواندنی است.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
          {loading ? 'در حال دریافت...' : `${fa(total)} بار`}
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
              placeholder="جست‌وجو بر اساس عنوان یا شهر مبدأ و مقصد"
              className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
          <select
            value={status}
            onChange={event => { setStatus(event.target.value as CargoStatusFilter); setPage(0); }}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700"
            aria-label="فیلتر وضعیت بار"
          >
            <option value="all">همه وضعیت‌ها</option>
            {Object.entries(cargoStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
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
          <div className="p-12 text-center text-sm text-slate-500">در حال دریافت بارها و حمل‌های مرتبط از سرور...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={30} className="mx-auto text-slate-300" />
            <p className="mt-3 font-bold text-slate-700">باری با این مشخصات پیدا نشد.</p>
            <p className="mt-1 text-xs text-slate-400">فیلترها را تغییر دهید یا دوباره جست‌وجو کنید.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[980px] text-right text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">بار و مسیر</th>
                    <th className="px-5 py-4 font-bold">صاحب کالا</th>
                    <th className="px-5 py-4 font-bold">راننده</th>
                    <th className="px-5 py-4 font-bold">وضعیت بار</th>
                    <th className="px-5 py-4 font-bold">وضعیت حمل</th>
                    <th className="px-5 py-4 font-bold">ثبت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map(item => {
                    const shipment = shipments[item.id];
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <b className="block text-slate-800">{item.title || 'عنوان ثبت نشده'}</b>
                          <span className="mt-1 block text-xs text-slate-500">{item.origin_city} ← {item.destination_city}</span>
                          <span className="mt-1 block text-[11px] text-slate-400">{fa(Number(item.weight_kg) || 0)} کیلوگرم{item.road_distance_km == null ? '' : ` · ${fa(Number(item.road_distance_km))} کیلومتر`}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-600">{profiles[item.shipper_id] || '—'}</td>
                        <td className="px-5 py-4 text-slate-600">{shipment ? profiles[shipment.driver_id] || '—' : 'تخصیص‌نیافته'}</td>
                        <td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{cargoStatusLabels[item.status]}</span></td>
                        <td className="px-5 py-4 text-slate-600">{shipment ? shipmentStatusLabels[shipment.status] : 'بدون حمل'}</td>
                        <td className="px-5 py-4 text-xs text-slate-500">{dateLabel(item.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {items.map(item => {
                const shipment = shipments[item.id];
                return (
                  <article key={item.id} className="space-y-3 p-4">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EAF1F7] text-[#234B6D]"><Package size={19} /></span>
                      <div className="min-w-0 flex-1">
                        <b className="block text-sm text-slate-800">{item.title || 'عنوان ثبت نشده'}</b>
                        <p className="mt-1 text-xs text-slate-500">{item.origin_city} ← {item.destination_city}</p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{cargoStatusLabels[item.status]}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                      <span>صاحب کالا: {profiles[item.shipper_id] || '—'}</span>
                      <span>راننده: {shipment ? profiles[shipment.driver_id] || '—' : 'تخصیص‌نیافته'}</span>
                      <span>وزن: {fa(Number(item.weight_kg) || 0)} کیلوگرم</span>
                      <span>حمل: {shipment ? shipmentStatusLabels[shipment.status] : 'بدون حمل'}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{dateLabel(item.created_at)}</p>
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
      <p className="text-xs leading-6 text-slate-400">این بخش وضعیت بار و حمل را از جداول واقعی با RLS دریافت می‌کند. هیچ تغییری در وضعیت بار، پیشنهاد یا حمل از این صفحه انجام نمی‌شود.</p>
    </section>
  );
}
