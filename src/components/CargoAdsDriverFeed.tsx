import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, RefreshCw, Search, Truck, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { iranDistanceLocations } from '@/data/iranDistanceLocations';
import { normalizeGeoName } from '@/lib/geoCatalog';
import { supabase } from '@/lib/supabase';
import {
  cargoAdsRequest,
  createCargoAdsIdempotencyKey,
  type CargoAdRow,
} from '@/lib/cargoAds';

type VehicleOption = {
  id: string;
  plate_number: string;
  vehicle_type: string;
  capacity_kg: number;
};

const field = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-sky-700 focus:ring-4 focus:ring-sky-100';
const money = (value: number) => new Intl.NumberFormat('fa-IR').format(value || 0);
const publishedTime = (value: string) => new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'short', timeStyle: 'short',
}).format(new Date(value));

function CityFilter({ title, value, onChange }: {
  title: string;
  value: string;
  onChange: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const selected = useMemo(() => iranDistanceLocations.find(item => item.id === value), [value]);
  const matches = useMemo(() => {
    const normalized = normalizeGeoName(query);
    if (!normalized) return [];
    return iranDistanceLocations
      .filter(item => normalizeGeoName(item.name).includes(normalized) ||
        normalizeGeoName(item.county).includes(normalized) ||
        normalizeGeoName(item.province).includes(normalized))
      .sort((a, b) => {
        const ar = normalizeGeoName(a.name) === normalized ? 0 : normalizeGeoName(a.name).startsWith(normalized) ? 1 : 2;
        const br = normalizeGeoName(b.name) === normalized ? 0 : normalizeGeoName(b.name).startsWith(normalized) ? 1 : 2;
        return ar - br || a.name.localeCompare(b.name, 'fa');
      }).slice(0, 10);
  }, [query]);

  return (
    <div className="relative min-w-0">
      <label className="mb-1 block text-xs font-bold text-slate-600">{title}</label>
      <input
        className={field}
        value={open ? query : selected ? selected.name + ' · ' + selected.province : ''}
        placeholder="همه شهرها"
        onFocus={() => { setOpen(true); setQuery(''); }}
        onChange={event => { setQuery(event.target.value); setOpen(true); onChange(''); }}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        autoComplete="off"
      />
      {open && query.trim() && <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        {matches.map(item => <button
          type="button"
          key={item.id}
          onMouseDown={event => event.preventDefault()}
          onClick={() => { onChange(item.id); setQuery(''); setOpen(false); }}
          className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 text-right text-xs last:border-0 hover:bg-sky-50"
        ><b>{item.name}</b><span className="text-slate-500">{item.county} · {item.province}</span></button>)}
        {!matches.length && <p className="p-3 text-center text-xs text-slate-500">شهری پیدا نشد.</p>}
      </div>}
      {value && <button type="button" onClick={() => onChange('')} className="mt-1 text-xs font-bold text-sky-800">حذف فیلتر شهر</button>}
    </div>
  );
}

function CargoAdCard({ ad, onOffer, onVisible }: {
  ad: CargoAdRow;
  onOffer: (ad: CargoAdRow) => void;
  onVisible: (id: string) => void;
}) {
  const elementRef = useRef<HTMLElement | null>(null);
  const calledRef = useRef(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6 && !calledRef.current) {
          calledRef.current = true;
          onVisible(ad.id);
          observer.disconnect();
          break;
        }
      }
    }, { threshold: [0.6] });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ad.id, onVisible]);

  return (
    <article ref={elementRef} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>{publishedTime(ad.published_at)}</span>
        <span className="inline-flex items-center gap-1"><Eye size={14}/> آگهی</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)] items-center gap-2">
        <b className="truncate text-center text-base font-black text-slate-900">{ad.origin_city_name}</b>
        <span className="text-center text-sky-700">←</span>
        <b className="truncate text-center text-base font-black text-slate-900">{ad.destination_city_name}</b>
      </div>
      <div className="mt-3 border-t border-slate-100 pt-3">
        <p className="text-sm font-bold text-slate-700">{ad.goods_type}</p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <span className="text-xs text-slate-500">قیمت اعلامی · {ad.price_basis === 'per_ton' ? 'هر تن' : 'کل بار'}</span>
          <b className="whitespace-nowrap text-lg font-black text-slate-950">{money(Number(ad.price_amount))} <span className="text-xs">تومان</span></b>
        </div>
      </div>
      <button
        type="button"
        disabled={!ad.accept_offers}
        onClick={() => onOffer(ad)}
        className="mt-4 w-full rounded-xl bg-sky-900 px-4 py-3 text-sm font-black text-white disabled:bg-slate-200 disabled:text-slate-500"
      >{ad.accept_offers ? 'ارسال پیشنهاد' : 'دریافت پیشنهاد برای این آگهی غیرفعال است'}</button>
    </article>
  );
}

export default function CargoAdsDriverFeed({ initialOriginCityKey = '', initialDestinationCityKey = '' }: {
  initialOriginCityKey?: string;
  initialDestinationCityKey?: string;
}) {
  const { profile, roles } = useAuth();
  const [originCityKey, setOriginCityKey] = useState(initialOriginCityKey);
  const [destinationCityKey, setDestinationCityKey] = useState(initialDestinationCityKey);
  const [ads, setAds] = useState<CargoAdRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [notice, setNotice] = useState('');
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [vehicleId, setVehicleId] = useState('');
  const [offerAd, setOfferAd] = useState<CargoAdRow | null>(null);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [sendingOffer, setSendingOffer] = useState(false);
  const offerKeyRef = useRef<string | null>(null);
  const [nextCursor, setNextCursor] = useState<{ published_at: string; id: string } | null>(null);

  const recordVisibleAd = useCallback(async (id: string) => {
    try {
      await cargoAdsRequest('record_view', { cargo_ad_id: id });
    } catch {
      // A failed view write may be retried only if the card becomes visible again.
    }
  }, []);

  const loadAds = async (append: boolean) => {
    if (loading) return;
    setLoading(true);
    setNotice('');
    try {
      const cursor = append ? nextCursor : null;
      const result = await cargoAdsRequest<CargoAdRow>('list_ads', {
        limit: 30,
        origin_city_key: originCityKey || null,
        destination_city_key: destinationCityKey || null,
        before_published_at: cursor?.published_at ?? null,
        before_id: cursor?.id ?? null,
      });
      const rows = result.items ?? [];
      setAds(current => append ? [...current, ...rows] : rows);
      setHasSearched(true);
      setHasMore(rows.length === 30);
      setNextCursor(rows.length ? {
        published_at: rows[rows.length - 1].published_at,
        id: rows[rows.length - 1].id,
      } : null);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'جستجوی آگهی‌ها انجام نشد.');
      if (!append) setAds([]);
    } finally {
      setLoading(false);
    }
  };

  const openOffer = async (ad: CargoAdRow) => {
    if (!profile?.id) return;
    setOfferAd(ad);
    setVehicleId('');
    setOfferPrice('');
    setOfferMessage('');
    offerKeyRef.current = null;
    setLoadingVehicles(true);
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('id, plate_number, vehicle_type, capacity_kg')
        .eq('driver_id', profile.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (error) throw error;
      const active = (data ?? []) as VehicleOption[];
      setVehicles(active);
      setVehicleId(active[0]?.id ?? '');
    } catch {
      setVehicles([]);
      setNotice('دریافت خودروهای فعال حساب انجام نشد.');
    } finally {
      setLoadingVehicles(false);
    }
  };

  const submitOffer = async () => {
    if (!offerAd || sendingOffer) return;
    if (!vehicleId || !offerPrice || Number(offerPrice) <= 0) {
      setNotice('خودروی فعال و قیمت پیشنهاد را انتخاب کنید.');
      return;
    }
    setSendingOffer(true);
    try {
      if (!offerKeyRef.current) offerKeyRef.current = createCargoAdsIdempotencyKey();
      await cargoAdsRequest('submit_offer', {
        cargo_ad_id: offerAd.id,
        vehicle_id: vehicleId,
        offered_price_toman: Number(offerPrice),
        message: offerMessage.trim() || null,
      }, offerKeyRef.current);
      offerKeyRef.current = null;
      setOfferAd(null);
      setNotice('پیشنهاد شما ثبت شد.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'ثبت پیشنهاد انجام نشد.');
    } finally {
      setSendingOffer(false);
    }
  };

  if (!roles.includes('driver')) {
    return <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">برای مشاهده آگهی‌ها باید نقش فعال راننده روی حساب شما ثبت شده باشد.</div>;
  }

  return (
    <section dir="rtl" className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-black text-slate-900">آگهی‌های فعال بار</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">فهرست فقط با جستجو یا تازه‌سازی صریح شما به‌روزرسانی می‌شود.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CityFilter title="مبدأ (اختیاری)" value={originCityKey} onChange={setOriginCityKey}/>
          <CityFilter title="مقصد (اختیاری)" value={destinationCityKey} onChange={setDestinationCityKey}/>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" disabled={loading} onClick={() => { setNextCursor(null); void loadAds(false); }} className="flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-3 py-3 text-sm font-black text-white disabled:opacity-60"><Search size={17}/>جستجو</button>
          <button type="button" disabled={loading || !hasSearched} onClick={() => { setNextCursor(null); void loadAds(false); }} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-black text-slate-700 disabled:opacity-40"><RefreshCw size={16}/>تازه‌سازی</button>
        </div>
      </div>

      {notice && <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-900">{notice}</div>}
      {loading && <p className="py-4 text-center text-sm text-slate-500">در حال دریافت آگهی‌ها...</p>}
      {!loading && hasSearched && ads.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center text-sm text-slate-500">آگهی فعالی برای این جستجو پیدا نشد.</div>}
      {ads.map(ad => <CargoAdCard key={ad.id} ad={ad} onOffer={openOffer} onVisible={recordVisibleAd}/>)}
      {hasMore && <button type="button" disabled={loading} onClick={() => void loadAds(true)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 disabled:opacity-50">نمایش آگهی‌های بیشتر</button>}

      {offerAd && <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-3 sm:items-center">
        <section className="w-full max-w-md space-y-4 rounded-2xl bg-white p-5 shadow-xl">
          <div className="flex items-center justify-between"><h3 className="text-lg font-black">ارسال پیشنهاد</h3><button type="button" onClick={() => setOfferAd(null)} aria-label="بستن" className="rounded-lg p-2 text-slate-500"><X/></button></div>
          <p className="text-sm text-slate-600">{offerAd.origin_city_name} ← {offerAd.destination_city_name}</p>
          {loadingVehicles ? <p className="text-sm text-slate-500">در حال دریافت خودروهای فعال...</p> : vehicles.length ? <>
            <label className="block text-sm font-bold">خودروی مورد استفاده
              <select className={field + ' mt-2'} value={vehicleId} onChange={event => { offerKeyRef.current = null; setVehicleId(event.target.value); }}>
                {vehicles.map(vehicle => <option key={vehicle.id} value={vehicle.id}>{vehicle.plate_number} · {vehicle.vehicle_type} · {money(Number(vehicle.capacity_kg))} کیلوگرم</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold">قیمت پیشنهادی (تومان)
              <input className={field + ' mt-2'} type="number" min="1" value={offerPrice} onChange={event => { offerKeyRef.current = null; setOfferPrice(event.target.value); }} placeholder="مبلغ پیشنهادی"/>
            </label>
            <label className="block text-sm font-bold">پیام (اختیاری)
              <textarea className={field + ' mt-2 min-h-20'} maxLength={500} value={offerMessage} onChange={event => { offerKeyRef.current = null; setOfferMessage(event.target.value); }} placeholder="توضیح کوتاه"/>
            </label>
            <button type="button" disabled={sendingOffer} onClick={() => void submitOffer()} className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-black text-white disabled:opacity-50">{sendingOffer ? 'در حال ثبت...' : 'ثبت پیشنهاد'}</button>
          </> : <div className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"><Truck className="mb-2" size={22}/>برای ارسال پیشنهاد ابتدا باید یک خودرو با وضعیت فعال در حساب راننده داشته باشید.</div>}
        </section>
      </div>}
    </section>
  );
}
