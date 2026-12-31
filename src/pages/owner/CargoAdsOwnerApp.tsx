import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Bell, ClipboardList, LogOut, PackagePlus, RefreshCw, Save, Truck, Users, Eye } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { iranDistanceLocations } from '@/data/iranDistanceLocations';
import { getRoadDistanceKm } from '@/lib/roadDistance';
import { normalizeGeoName } from '@/lib/geoCatalog';
import {
  cargoAdsRequest,
  createCargoAdsIdempotencyKey,
  type CargoAdOfferRow,
  type CargoAdRow,
} from '@/lib/cargoAds';

const field = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-right text-sm text-slate-800 outline-none focus:border-sky-700 focus:ring-4 focus:ring-sky-100';
const label = 'mb-2 block text-sm font-bold text-slate-700';
const vehicleOptions = [
  { value: 'trailer', label: 'تریلی' },
  { value: 'truck_heavy', label: 'کامیون سنگین' },
  { value: 'truck_medium', label: 'کامیون متوسط / خاور' },
  { value: 'truck_light', label: 'کامیونت' },
  { value: 'pickup', label: 'نیسان و وانت' },
  { value: 'van', label: 'ون' },
  { value: 'any', label: 'بدون محدودیت نوع خودرو' },
];
const money = (value: number) => new Intl.NumberFormat('fa-IR').format(value || 0);
const dateTime = (value: string) => new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'medium', timeStyle: 'short',
}).format(new Date(value));

function CityPicker({ title, selectedId, onSelect }: {
  title: string;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const selected = useMemo(() => iranDistanceLocations.find(item => item.id === selectedId), [selectedId]);
  const matches = useMemo(() => {
    const normalized = normalizeGeoName(query);
    if (!normalized) return [];
    return iranDistanceLocations
      .filter(item =>
        normalizeGeoName(item.name).includes(normalized) ||
        normalizeGeoName(item.county).includes(normalized) ||
        normalizeGeoName(item.province).includes(normalized)
      )
      .sort((a, b) => {
        const aName = normalizeGeoName(a.name);
        const bName = normalizeGeoName(b.name);
        const aRank = aName === normalized ? 0 : aName.startsWith(normalized) ? 1 : 2;
        const bRank = bName === normalized ? 0 : bName.startsWith(normalized) ? 1 : 2;
        return aRank - bRank || a.name.localeCompare(b.name, 'fa');
      })
      .slice(0, 12);
  }, [query]);

  return (
    <div className="relative">
      <label className={label}>{title}</label>
      <input
        className={field}
        value={open ? query : selected ? selected.name + ' · ' + selected.province : query}
        placeholder="نام شهر را جستجو کنید"
        onFocus={() => { setOpen(true); setQuery(''); }}
        onChange={event => { setQuery(event.target.value); setOpen(true); onSelect(''); }}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        autoComplete="off"
      />
      {open && query.trim() && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
          {matches.length ? matches.map(item => (
            <button
              type="button"
              key={item.id}
              onMouseDown={event => event.preventDefault()}
              onClick={() => { onSelect(item.id); setQuery(''); setOpen(false); }}
              className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-3 py-3 text-right text-sm last:border-0 hover:bg-sky-50"
            >
              <b>{item.name}</b>
              <span className="text-xs text-slate-500">{item.county} · {item.province}</span>
            </button>
          )) : <p className="px-3 py-4 text-center text-sm text-slate-500">شهری پیدا نشد.</p>}
        </div>
      )}
    </div>
  );
}

export default function CargoAdsOwnerApp() {
  const { profile, signOut } = useAuth();
  const [page, setPage] = useState<'home' | 'create' | 'history'>('home');
  const [ads, setAds] = useState<CargoAdRow[]>([]);
  const [offers, setOffers] = useState<CargoAdOfferRow[]>([]);
  const [selectedAd, setSelectedAd] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const createKeyRef = useRef<string | null>(null);
  const [notice, setNotice] = useState('');
  const [originCityKey, setOriginCityKey] = useState('');
  const [destinationCityKey, setDestinationCityKey] = useState('');
  const [goodsType, setGoodsType] = useState('');
  const [loadKind, setLoadKind] = useState<'partial' | 'full'>('full');
  const [quantity, setQuantity] = useState('');
  const [vehicleType, setVehicleType] = useState('trailer');
  const [priceAmount, setPriceAmount] = useState('');
  const [priceBasis, setPriceBasis] = useState<'total' | 'per_ton'>('total');
  const [description, setDescription] = useState('');
  const [acceptOffers, setAcceptOffers] = useState(true);

  const loadMyAds = useCallback(async () => {
    setLoading(true);
    try {
      const result = await cargoAdsRequest<CargoAdRow>('list_my_ads');
      setAds(result.items ?? []);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'دریافت آگهی‌ها انجام نشد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadMyAds(); }, [loadMyAds]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const publish = async () => {
    if (publishing) return;
    if (!originCityKey || !destinationCityKey || originCityKey === destinationCityKey) {
      setNotice('مبدأ و مقصد معتبر و متفاوت انتخاب کنید.');
      return;
    }
    if (!goodsType.trim() || !quantity || Number(quantity) <= 0 || !priceAmount || Number(priceAmount) <= 0) {
      setNotice('نوع کالا، مقدار بار و قیمت را کامل و معتبر وارد کنید.');
      return;
    }
    setPublishing(true);
    try {
      const distance = await getRoadDistanceKm(originCityKey, destinationCityKey);
      if (!Number.isFinite(distance) || distance < 0 || distance > 10000) {
        throw new Error('برای این مسیر مسافت معتبر در بانک آفلاین پیدا نشد؛ آگهی منتشر نشد.');
      }
      if (!createKeyRef.current) createKeyRef.current = createCargoAdsIdempotencyKey();
      const result = await cargoAdsRequest<CargoAdRow>('create_ad', {
        origin_city_key: originCityKey,
        destination_city_key: destinationCityKey,
        goods_type: goodsType.trim(),
        load_kind: loadKind,
        quantity: Number(quantity),
        quantity_unit: loadKind === 'partial' ? 'kg' : 'ton',
        required_vehicle_type: vehicleType,
        price_amount: Number(priceAmount),
        price_basis: priceBasis,
        description: description.trim() || null,
        route_distance_km: distance,
        accept_offers: acceptOffers,
      }, createKeyRef.current);
      createKeyRef.current = null;
      setNotice('آگهی با موفقیت منتشر شد.');
      setOriginCityKey('');
      setDestinationCityKey('');
      setGoodsType('');
      setQuantity('');
      setPriceAmount('');
      setDescription('');
      setAcceptOffers(true);
      setPage('history');
      await loadMyAds();
      void result;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'انتشار آگهی انجام نشد.');
    } finally {
      setPublishing(false);
    }
  };

  const showOffers = async (adId: string) => {
    setSelectedAd(adId);
    try {
      const result = await cargoAdsRequest<CargoAdOfferRow>('list_offers', { cargo_ad_id: adId });
      setOffers(result.items ?? []);
    } catch (error) {
      setOffers([]);
      setNotice(error instanceof Error ? error.message : 'دریافت پیشنهادها انجام نشد.');
    }
  };

  const activeCount = ads.filter(ad => ad.status === 'published' && new Date(ad.expires_at).getTime() > Date.now()).length;

  return (
    <div dir="rtl" className="min-h-[100dvh] bg-slate-50 pb-8 text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <div className="min-w-0">
            <b className="block truncate text-sm text-slate-900">پنل صاحب کالا</b>
            <span className="block truncate text-xs text-slate-500">{profile?.full_name || profile?.phone || 'حساب صاحب کالا'}</span>
          </div>
          <button type="button" onClick={() => void signOut()} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">
            <LogOut size={16}/> خروج
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 py-5">
        {notice && <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-900">{notice}</div>}

        {page === 'home' && (
          <>
            <section className="rounded-3xl bg-gradient-to-l from-sky-950 to-sky-800 p-5 text-white">
              <p className="text-sm text-sky-100">سامانه انتشار آگهی بار</p>
              <h1 className="mt-2 text-2xl font-black">فرصت حمل خود را معرفی کنید</h1>
              <p className="mt-2 text-sm leading-6 text-sky-100">لوجیران در این مرحله آگهی را منتشر می‌کند و رانندگان می‌توانند آن را ببینند یا پیشنهاد بفرستند؛ اجرای حمل در این مرحله انجام نمی‌شود.</p>
              <p className="mt-3 rounded-xl border border-amber-200/30 bg-amber-100/10 p-3 text-xs leading-6 text-amber-50">برای انتشار، نقش فعال صاحب کالا و تأیید احراز هویت لازم است. مسیر کامل دریافت پشت‌ورو کارت ملی و ویدیوی زنده هنوز باید تکمیل شود؛ این نسخه به‌تنهایی آن الزام را اثبات نمی‌کند.</p>
              <button type="button" onClick={() => setPage('create')} className="mt-4 flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 font-black text-slate-950">
                <PackagePlus size={19}/> انتشار آگهی جدید
              </button>
            </section>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <span className="text-xs text-slate-500">آگهی‌های من</span>
                <b className="mt-1 block text-2xl tabular-nums">{money(ads.length)}</b>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <span className="text-xs text-slate-500">آگهی‌های فعال</span>
                <b className="mt-1 block text-2xl tabular-nums">{money(activeCount)}</b>
              </div>
            </div>
            <button type="button" onClick={() => { setPage('history'); void loadMyAds(); }} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-right shadow-sm">
              <ClipboardList className="text-sky-800"/><span className="flex-1"><b>تاریخچه آگهی‌ها</b><small className="mt-1 block text-slate-500">مشاهده وضعیت، بازدیدها و پیشنهادها</small></span><ArrowRight className="rotate-180 text-slate-400"/>
            </button>
          </>
        )}

        {page === 'create' && (
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-black">انتشار آگهی بار</h1>
              <button type="button" onClick={() => setPage('home')} className="rounded-lg p-2 text-slate-500" aria-label="بازگشت"><ArrowRight/></button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <CityPicker title="شهر مبدأ" selectedId={originCityKey} onSelect={id => { createKeyRef.current = null; setOriginCityKey(id); }}/>
              <CityPicker title="شهر مقصد" selectedId={destinationCityKey} onSelect={id => { createKeyRef.current = null; setDestinationCityKey(id); }}/>
            </div>
            <div>
              <label className={label}>نوع کالا</label>
              <input className={field} maxLength={120} value={goodsType} onChange={event => { createKeyRef.current = null; setGoodsType(event.target.value); }} placeholder="مثلاً مصالح ساختمانی، مواد غذایی، محصولات کشاورزی"/>
            </div>
            <div>
              <label className={label}>نوع بار</label>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button type="button" onClick={() => { createKeyRef.current = null; setLoadKind('partial'); setQuantity(''); }} className={loadKind === 'partial' ? 'rounded-lg bg-white py-3 font-black text-sky-900 shadow-sm' : 'rounded-lg py-3 font-bold text-slate-500'}>روباری · کیلوگرم</button>
                <button type="button" onClick={() => { createKeyRef.current = null; setLoadKind('full'); setQuantity(''); }} className={loadKind === 'full' ? 'rounded-lg bg-white py-3 font-black text-sky-900 shadow-sm' : 'rounded-lg py-3 font-bold text-slate-500'}>دربستی · تن</button>
              </div>
            </div>
            <div>
              <label className={label}>مقدار بار ({loadKind === 'partial' ? 'کیلوگرم' : 'تن'})</label>
              <input className={field} type="number" min="0.001" step={loadKind === 'partial' ? '1' : '0.001'} value={quantity} onChange={event => { createKeyRef.current = null; setQuantity(event.target.value); }} placeholder={loadKind === 'partial' ? 'مثلاً ۸۵۰۰' : 'مثلاً ۲۲'}/>
            </div>
            <div>
              <label className={label}>نوع خودروی موردنیاز</label>
              <select className={field} value={vehicleType} onChange={event => { createKeyRef.current = null; setVehicleType(event.target.value); }}>
                {vehicleOptions.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>قیمت به تومان</label>
              <div className="mb-2 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button type="button" onClick={() => { createKeyRef.current = null; setPriceBasis('total'); }} className={priceBasis === 'total' ? 'rounded-lg bg-white py-2.5 text-sm font-black text-sky-900 shadow-sm' : 'rounded-lg py-2.5 text-sm font-bold text-slate-500'}>کل بار</button>
                <button type="button" onClick={() => { createKeyRef.current = null; setPriceBasis('per_ton'); }} className={priceBasis === 'per_ton' ? 'rounded-lg bg-white py-2.5 text-sm font-black text-sky-900 shadow-sm' : 'rounded-lg py-2.5 text-sm font-bold text-slate-500'}>هر تن</button>
              </div>
              <input className={field} type="number" min="1" step="1" value={priceAmount} onChange={event => { createKeyRef.current = null; setPriceAmount(event.target.value); }} placeholder="مبلغ پیشنهادی به تومان"/>
            </div>
            <div>
              <label className={label}>توضیحات (اختیاری)</label>
              <textarea className={field + ' min-h-24 resize-y'} maxLength={4000} value={description} onChange={event => { createKeyRef.current = null; setDescription(event.target.value); }} placeholder="توضیحات تکمیلی درباره بار"/>
            </div>
            <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-amber-950">
              <input type="checkbox" checked={acceptOffers} onChange={event => { createKeyRef.current = null; setAcceptOffers(event.target.checked); }} className="mt-0.5 h-5 w-5 accent-amber-600"/>
              <span>اجازه دریافت پیشنهاد از رانندگان</span>
            </label>
            <p className="rounded-xl bg-slate-50 p-3 text-xs leading-6 text-slate-600">تاریخ و ساعت انتشار توسط سرور ثبت می‌شود و آگهی دقیقاً ۲۴ ساعت پس از انتشار منقضی خواهد شد. مسافت جاده‌ای از بانک آفلاین مشترک محاسبه و در آگهی ذخیره می‌شود.</p>
            <button type="button" disabled={publishing} onClick={() => void publish()} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-black text-white disabled:opacity-60">
              <Save size={18}/>{publishing ? 'در حال انتشار...' : 'انتشار آگهی'}
            </button>
          </section>
        )}

        {page === 'history' && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><button type="button" onClick={() => setPage('home')} className="rounded-lg p-2 text-slate-500"><ArrowRight/></button><h1 className="text-lg font-black">تاریخچه آگهی‌ها</h1></div>
              <button type="button" disabled={loading} onClick={() => void loadMyAds()} className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold"><RefreshCw size={14}/> تازه‌سازی</button>
            </div>
            {loading && <p className="py-5 text-center text-sm text-slate-500">در حال دریافت آگهی‌ها...</p>}
            {!loading && ads.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">هنوز آگهی‌ای منتشر نکرده‌اید.</div>}
            {ads.map(ad => {
              const expired = new Date(ad.expires_at).getTime() <= Date.now() || ad.status !== 'published';
              return (
                <article key={ad.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0"><b className="block truncate">{ad.origin_city_name} ← {ad.destination_city_name}</b><span className="mt-1 block text-xs text-slate-500">{ad.goods_type}</span></div>
                    <span className={expired ? 'shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500' : 'shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700'}>{expired ? 'منقضی‌شده' : 'فعال'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <p><span className="text-xs text-slate-500">مقدار</span><b className="mt-1 block">{money(Number(ad.quantity))} {ad.quantity_unit === 'kg' ? 'کیلوگرم' : 'تن'}</b></p>
                    <p><span className="text-xs text-slate-500">قیمت</span><b className="mt-1 block">{money(Number(ad.price_amount))} تومان {ad.price_basis === 'per_ton' ? '/ تن' : 'کل بار'}</b></p>
                    <p><span className="text-xs text-slate-500">زمان انتشار</span><b className="mt-1 block text-xs">{dateTime(ad.published_at)}</b></p>
                    <p><span className="text-xs text-slate-500">انقضا</span><b className="mt-1 block text-xs">{dateTime(ad.expires_at)}</b></p>
                  </div>
                  {ad.description && <p className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">{ad.description}</p>}
                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs font-bold text-slate-600">
                    <span className="inline-flex items-center gap-1"><Eye size={15}/>{money(Number(ad.unique_views || 0))} بازدید یکتا</span>
                    <span className="inline-flex items-center gap-1"><Users size={15}/>{money(Number(ad.offer_count || 0))} پیشنهاد</span>
                  </div>
                  {ad.accept_offers && <button type="button" onClick={() => void showOffers(ad.id)} className="w-full rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-sm font-black text-sky-900">مشاهده پیشنهادها</button>}
                  {selectedAd === ad.id && (
                    <div className="space-y-2 rounded-xl bg-slate-50 p-3">
                      <b className="text-sm">پیشنهادهای رانندگان</b>
                      {offers.length === 0 ? <p className="text-xs text-slate-500">هنوز پیشنهادی ثبت نشده است.</p> : offers.map(offer => (
                        <div key={offer.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
                          <div className="flex justify-between gap-2"><b>{money(Number(offer.offered_price_toman))} تومان</b><span className="text-xs text-slate-500">{dateTime(offer.created_at)}</span></div>
                          <p className="mt-2 text-xs text-slate-600">خودرو: {offer.vehicle_snapshot.plate_number} · {offer.vehicle_snapshot.vehicle_type}</p>
                          <p className="mt-1 text-xs text-slate-600">ظرفیت: {money(Number(offer.vehicle_snapshot.capacity_kg))} کیلوگرم</p>
                          {offer.message && <p className="mt-2 text-xs leading-5 text-slate-600">{offer.message}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid h-16 max-w-2xl grid-cols-3 gap-2 px-3">
          <button type="button" onClick={() => setPage('home')} className="flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-600"><Bell size={19}/>خانه</button>
          <button type="button" onClick={() => setPage('create')} className="flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-600"><PackagePlus size={19}/>انتشار آگهی</button>
          <button type="button" onClick={() => { setPage('history'); void loadMyAds(); }} className="flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-600"><ClipboardList size={19}/>آگهی‌های من</button>
        </div>
      </nav>
    </div>
  );
}
