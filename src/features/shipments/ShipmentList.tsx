import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock3, Package, RefreshCw, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

type Role = 'driver' | 'shipper';
type ShipmentStatus = 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'completed' | 'cancelled';
type ShipmentRow = {
  id: string;
  cargo_id: string;
  status: ShipmentStatus;
  agreed_price_toman: number;
  created_at: string;
  pickup_time: string | null;
  delivery_time: string | null;
  completion_time: string | null;
};
type CargoRow = {
  id: string;
  title: string | null;
  origin_city: string;
  destination_city: string;
  weight_kg: number | null;
  road_distance_km: number | null;
  required_vehicle_type: string | null;
};
type ShipmentItem = ShipmentRow & { cargo: CargoRow | null };

const statusText: Record<ShipmentStatus, string> = {
  accepted: 'پیشنهاد پذیرفته شده؛ آماده بارگیری',
  picked_up: 'بارگیری تأیید شده',
  in_transit: 'در مسیر حمل',
  delivered: 'تحویل ثبت شده؛ منتظر تأیید صاحب کالا',
  completed: 'حمل با تأیید صاحب کالا تکمیل شد',
  cancelled: 'حمل لغو شده',
};
const nextAction: Record<string, { status: ShipmentStatus; label: string; note: string } | undefined> = {
  driver_accepted: { status: 'picked_up', label: 'تأیید بارگیری', note: 'راننده بارگیری را تأیید کرد.' },
  driver_picked_up: { status: 'in_transit', label: 'شروع حمل', note: 'راننده حرکت و حمل بار را آغاز کرد.' },
  driver_in_transit: { status: 'delivered', label: 'ثبت تحویل بار', note: 'راننده تحویل بار به صاحب کالا را اعلام کرد.' },
  shipper_delivered: { status: 'completed', label: 'تأیید نهایی تحویل', note: 'صاحب کالا دریافت بار را تأیید کرد.' },
};
const fa = (value: string | number) => String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
const money = (value: number) => new Intl.NumberFormat('fa-IR').format(Number(value) || 0);

export function ShipmentList({ role }: { role: Role }) {
  const { profile } = useAuth();
  const [items, setItems] = useState<ShipmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [message, setMessage] = useState('');
  const retryKeys = useRef(new Map<string, string>());

  const refresh = useCallback(async () => {
    if (!profile?.id) { setItems([]); setLoading(false); return; }
    setLoading(true);
    setMessage('');
    const participantColumn = role === 'driver' ? 'driver_id' : 'shipper_id';
    const { data: shipments, error } = await supabase
      .from('shipments')
      .select('id,cargo_id,status,agreed_price_toman,created_at,pickup_time,delivery_time,completion_time')
      .eq(participantColumn, profile.id)
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) {
      setMessage('دریافت وضعیت حمل‌ها انجام نشد. دوباره تازه‌سازی کنید.');
      setLoading(false);
      return;
    }
    const rows = (shipments ?? []) as ShipmentRow[];
    const cargoIds = [...new Set(rows.map(row => row.cargo_id))];
    const { data: cargoRows, error: cargoError } = cargoIds.length
      ? await supabase.from('cargo')
          .select('id,title,origin_city,destination_city,weight_kg,road_distance_km,required_vehicle_type')
          .in('id', cargoIds)
      : { data: [], error: null };
    if (cargoError) {
      setMessage('اطلاعات بارهای مرتبط دریافت نشد.');
      setLoading(false);
      return;
    }
    const cargoById = new Map(((cargoRows ?? []) as CargoRow[]).map(row => [row.id, row]));
    setItems(rows.map(row => ({ ...row, cargo: cargoById.get(row.cargo_id) ?? null })));
    setLoading(false);
  }, [profile?.id, role]);

  useEffect(() => { void refresh(); }, [refresh]);

  const transition = async (item: ShipmentItem) => {
    let action: { status: ShipmentStatus; label: string; note: string } | undefined;
    if (role === 'driver') {
      action = nextAction[`driver_${item.status}`];
    } else if (item.status === 'delivered') {
      action = nextAction.shipper_delivered;
    }
    if (!action) return;
    const keyId = `${item.id}:${action.status}`;
    const key = retryKeys.current.get(keyId) ?? crypto.randomUUID();
    retryKeys.current.set(keyId, key);
    setBusyId(item.id);
    setMessage('');
    try {
      const { error } = await supabase.rpc('transition_shipment', {
        p_shipment_id: item.id,
        p_new_status: action.status,
        p_note: action.note,
        p_idempotency_key: key,
      });
      if (error) throw new Error(error.message);
      retryKeys.current.delete(keyId);
      await refresh();
      setMessage(action.status === 'completed'
        ? 'تحویل نهایی ثبت شد؛ حمل تکمیل شد.'
        : action.status === 'delivered'
          ? 'تحویل توسط راننده ثبت شد؛ منتظر تأیید صاحب کالا است.'
          : 'وضعیت حمل با موفقیت به‌روزرسانی شد.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تغییر وضعیت حمل انجام نشد؛ دوباره تلاش کنید.');
    } finally {
      setBusyId('');
    }
  };

  return <section dir="rtl" className="space-y-3">
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-black text-slate-900">{role === 'driver' ? 'سفرهای من' : 'حمل‌های واگذارشده'}</h2>
        <p className="mt-1 text-xs text-slate-500">وضعیت‌ها از سوابق حمل در سامانه خوانده می‌شوند.</p>
      </div>
      <button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-50">
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''}/> تازه‌سازی
      </button>
    </div>
    {message && <p role="status" className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-700">{message}</p>}
    {loading ? <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">در حال دریافت حمل‌ها...</div>
      : items.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><Truck className="mx-auto h-8 w-8 text-slate-400"/><p className="mt-3 text-sm font-bold text-slate-700">هنوز حملی به این حساب واگذار نشده است.</p></div>
      : items.map(item => {
        const action = role === 'driver' ? nextAction[`driver_${item.status}`] : item.status === 'delivered' ? nextAction.shipper_delivered : undefined;
        return <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700"><Package size={20}/></span>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-sm text-slate-900">{item.cargo?.title || 'بار ثبت‌شده'}</b>
              <p className="mt-1 text-sm font-bold text-slate-700">{item.cargo?.origin_city || '—'} ← {item.cargo?.destination_city || '—'}</p>
              <p className="mt-1 text-xs text-slate-500">{item.cargo?.weight_kg ? `${fa(Number(item.cargo.weight_kg) / 1000)} تن` : 'وزن ثبت نشده'} · {money(Number(item.agreed_price_toman))} تومان</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 p-3">
            {item.status === 'completed' ? <CheckCircle2 size={17} className="shrink-0 text-emerald-600"/> : <Clock3 size={17} className="shrink-0 text-slate-500"/>}
            <span className="text-xs font-bold text-slate-700">{statusText[item.status]}</span>
          </div>
          {item.status === 'delivered' && role === 'driver' && <p className="mt-3 text-xs leading-6 text-slate-500">اعلام تحویل ثبت شده است. پس از تأیید صاحب کالا، این حمل تکمیل می‌شود.</p>}
          {action && <button type="button" disabled={busyId === item.id} onClick={() => void transition(item)} className="mt-3 w-full rounded-xl bg-[#032E5C] py-3 text-sm font-black text-white disabled:opacity-50">
            {busyId === item.id ? 'در حال ثبت...' : action.label}
          </button>}
          {item.status === 'completed' && <p className="mt-3 text-xs font-bold text-emerald-700">این حمل در سوابق نهایی ثبت شده است.</p>}
        </article>;
      })}
  </section>;
}
