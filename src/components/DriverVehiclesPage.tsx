import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Truck } from 'lucide-react';
import { hasSupabaseConfig, supabase } from '@/lib/supabase';

type VehicleRecord = {
  id: string;
  plate_number: string | null;
  vehicle_type: string | null;
  capacity_kg: number | null;
  capacity_volume: number | null;
  length_m: number | null;
  width_m: number | null;
  height_m: number | null;
  status: string;
  is_active: boolean;
  created_at: string;
};

type DriverVehiclesPageProps = {
  userId: string | null;
  isDemoMode: boolean;
};

const vehicleTypeLabels: Record<string, string> = {
  truck_light: 'کامیون سبک',
  truck_medium: 'کامیون متوسط',
  truck_heavy: 'کامیون سنگین',
  trailer: 'تریلی',
  pickup: 'وانت',
  van: 'ون',
};

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—';
  return new Intl.NumberFormat('fa-IR').format(Number(value));
}

function statusLabel(status: string) {
  if (status === 'active') return 'تأیید شده';
  if (status === 'pending_verification') return 'در انتظار بررسی';
  return 'غیرفعال';
}

function activationError(message: string) {
  if (message.includes('DRIVER_VERIFICATION_REQUIRED')) return 'برای انتخاب خودرو، ابتدا احراز هویت راننده باید تأیید شود.';
  if (message.includes('ACTIVE_DRIVER_ROLE_REQUIRED')) return 'نقش فعال راننده برای این حساب ثبت نشده است.';
  if (message.includes('ACTIVE_ACCOUNT_REQUIRED')) return 'وضعیت حساب اجازه این عملیات را نمی‌دهد.';
  if (message.includes('VEHICLE_NOT_APPROVED')) return 'این خودرو هنوز تأیید نشده است.';
  if (message.includes('VEHICLE_NOT_FOUND')) return 'خودرو پیدا نشد یا دیگر متعلق به این حساب نیست.';
  return 'تغییر خودروی فعال انجام نشد. لطفاً دوباره تلاش کنید.';
}

export function DriverVehiclesPage({ userId, isDemoMode }: DriverVehiclesPageProps) {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingVehicleId, setSavingVehicleId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadVehicles = useCallback(async () => {
    if (isDemoMode || !hasSupabaseConfig || !userId) return;
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('vehicles')
      .select('id, plate_number, vehicle_type, capacity_kg, capacity_volume, length_m, width_m, height_m, status, is_active, created_at')
      .eq('driver_id', userId)
      .order('created_at', { ascending: false });
    if (queryError) {
      setError('دریافت فهرست خودروها انجام نشد. اتصال را بررسی و دوباره تلاش کنید.');
    } else {
      setVehicles((data ?? []) as unknown as VehicleRecord[]);
    }
    setLoading(false);
  }, [isDemoMode, userId]);

  useEffect(() => {
    void loadVehicles();
  }, [loadVehicles]);

  const activateVehicle = async (vehicleId: string) => {
    if (!userId || isDemoMode || !hasSupabaseConfig || savingVehicleId) return;
    setSavingVehicleId(vehicleId);
    setError('');
    setNotice('');
    const { error: rpcError } = await supabase.rpc('set_active_vehicle', {
      p_vehicle_id: vehicleId,
      p_idempotency_key: crypto.randomUUID(),
    });
    if (rpcError) {
      setError(activationError(rpcError.message ?? ''));
    } else {
      setNotice('خودروی فعال با موفقیت تغییر کرد.');
      await loadVehicles();
    }
    setSavingVehicleId(null);
  };

  if (isDemoMode) {
    return (
      <section dir="rtl" className="mx-auto w-full max-w-3xl rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-5 text-right">
        <h2 className="text-lg font-black text-gray-900">خودروهای من</h2>
        <p className="mt-2 text-sm leading-7 text-gray-700">این بخش در حالت نمایشی به داده‌های واقعی ناوگان وصل نمی‌شود. برای جلوگیری از ترکیب داده آزمایشی و واقعی، انتخاب خودرو در این حالت غیرفعال است.</p>
      </section>
    );
  }

  if (!hasSupabaseConfig) {
    return (
      <section dir="rtl" className="mx-auto w-full max-w-3xl rounded-2xl border border-gray-200 bg-white p-5 text-right">
        <h2 className="text-lg font-black">خودروهای من</h2>
        <p className="mt-2 text-sm leading-7 text-gray-600">اتصال حساب واقعی هنوز در این نسخه فعال نشده است؛ فهرست خودروها پس از فعال‌شدن اتصال نمایش داده می‌شود.</p>
      </section>
    );
  }

  if (!userId) {
    return (
      <section dir="rtl" className="mx-auto w-full max-w-3xl rounded-2xl border border-gray-200 bg-white p-5 text-right">
        <h2 className="text-lg font-black">خودروهای من</h2>
        <p className="mt-2 text-sm leading-7 text-gray-600">برای مشاهده و انتخاب خودروی فعال، ابتدا وارد حساب راننده شوید.</p>
      </section>
    );
  }

  return (
    <section dir="rtl" className="mx-auto w-full max-w-3xl space-y-4 text-right">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-gray-900">خودروهای ثبت‌شده</h2>
          <p className="mt-1 text-sm leading-6 text-gray-500">یک خودروی تأییدشده را به‌عنوان خودروی فعال انتخاب کنید. پیشنهادهای قبلی با خودروی زمان ثبت خود باقی می‌مانند.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadVehicles()}
          disabled={loading}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          به‌روزرسانی
        </button>
      </div>

      {notice && <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}

      {loading && vehicles.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">در حال دریافت فهرست خودروها…</div>
      ) : vehicles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center">
          <Truck className="mx-auto h-9 w-9 text-gray-400" />
          <h3 className="mt-3 font-black text-gray-800">خودرویی برای این حساب ثبت نشده است</h3>
          <p className="mt-2 text-sm leading-6 text-gray-500">پس از ثبت و تأیید خودرو، می‌توانید از همین صفحه خودروی فعال را انتخاب کنید.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {vehicles.map(vehicle => {
            const approved = vehicle.status === 'active';
            const dimensions = [vehicle.length_m, vehicle.width_m, vehicle.height_m]
              .every(value => value !== null && value !== undefined)
              ? [vehicle.length_m, vehicle.width_m, vehicle.height_m].map(value => formatNumber(value)).join(' × ')
              : null;
            return (
              <article key={vehicle.id} className={`rounded-2xl border bg-white p-4 shadow-sm ${vehicle.is_active ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-gray-200'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-black text-gray-900">{vehicleTypeLabels[vehicle.vehicle_type ?? ''] ?? vehicle.vehicle_type ?? 'نوع خودرو ثبت نشده'}</h3>
                    <p className="mt-1 text-sm font-bold text-gray-600">پلاک: {vehicle.plate_number || 'ثبت نشده'}</p>
                  </div>
                  {vehicle.is_active ? (
                    <span className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-black text-emerald-700"><CheckCircle2 className="h-4 w-4" /> خودروی فعال</span>
                  ) : (
                    <span className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold ${approved ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-800'}`}>{statusLabel(vehicle.status)}</span>
                  )}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-gray-50 p-3"><span className="block text-gray-500">ظرفیت وزن</span><b className="mt-1 block text-sm text-gray-800">{formatNumber(vehicle.capacity_kg)} کیلوگرم</b></div>
                  <div className="rounded-xl bg-gray-50 p-3"><span className="block text-gray-500">ظرفیت حجم</span><b className="mt-1 block text-sm text-gray-800">{formatNumber(vehicle.capacity_volume)}</b></div>
                </div>
                {dimensions && <p className="mt-3 text-xs text-gray-500">ابعاد (متر): <b className="text-gray-700">{dimensions}</b></p>}
                {approved && !vehicle.is_active ? (
                  <button
                    type="button"
                    onClick={() => void activateVehicle(vehicle.id)}
                    disabled={savingVehicleId !== null}
                    className="mt-4 min-h-11 w-full rounded-xl bg-primary-600 px-4 text-sm font-black text-white transition-opacity disabled:opacity-50"
                  >
                    {savingVehicleId === vehicle.id ? 'در حال ثبت انتخاب…' : 'انتخاب به‌عنوان خودروی فعال'}
                  </button>
                ) : !approved ? (
                  <p className="mt-4 rounded-xl bg-gray-50 px-3 py-2 text-xs leading-5 text-gray-500">پس از تأیید مدارک خودرو، امکان انتخاب آن فعال می‌شود.</p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
