import { supabase } from '@/lib/supabase';

export type CargoAdRow = {
  id: string;
  origin_city_key: string;
  destination_city_key: string;
  origin_city_name: string;
  destination_city_name: string;
  goods_type: string;
  load_kind: 'partial' | 'full';
  quantity: number;
  quantity_unit: 'kg' | 'ton';
  required_vehicle_type: string;
  price_amount: number;
  price_basis: 'total' | 'per_ton';
  description?: string | null;
  route_distance_km: number;
  accept_offers: boolean;
  status?: 'published' | 'withdrawn';
  published_at: string;
  expires_at: string;
  unique_views?: number;
  offer_count?: number;
};

export type CargoAdOfferRow = {
  id: string;
  driver_id: string;
  vehicle_snapshot: {
    vehicle_id: string;
    vehicle_type: string;
    plate_number: string;
    capacity_kg: number;
    capacity_volume: number | null;
    length_m: number | null;
    width_m: number | null;
    height_m: number | null;
  };
  offered_price_toman: number;
  message: string | null;
  created_at: string;
};

type CargoAdsResponse<T> = { ok: true; items?: T[]; [key: string]: unknown };

export function createCargoAdsIdempotencyKey(): string {
  if (!globalThis.crypto?.randomUUID) throw new Error('شناسه امن درخواست در این دستگاه در دسترس نیست.');
  return globalThis.crypto.randomUUID();
}

export async function cargoAdsRequest<T>(
  action: string,
  payload: Record<string, unknown> = {},
  idempotencyKey?: string,
): Promise<CargoAdsResponse<T>> {
  const { data, error } = await supabase.functions.invoke('cargo-ads', {
    body: { action, payload },
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
  });
  if (error) {
    let message = error.message || 'ارتباط با سرویس آگهی‌ها برقرار نشد.';
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      try {
        const body = await context.clone().json() as { error?: unknown; message?: unknown };
        if (typeof body.error === 'string') message = body.error;
        else if (typeof body.message === 'string') message = body.message;
      } catch {
        // Keep the SDK error when the response body is not JSON.
      }
    }
    throw new Error(message);
  }
  if (!data || typeof data !== 'object' || data.ok !== true) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'پاسخ سرویس آگهی معتبر نیست.');
  }
  return data as CargoAdsResponse<T>;
}
