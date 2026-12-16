import { supabase } from '@/lib/supabase';
import { showToast } from '@/components/ui/Toast';
import type { Shipment, ShipmentStatus } from '@/types';

export async function updateShipmentStatus(
  shipment: Shipment,
  newStatus: ShipmentStatus,
  _userId: string,
  note?: string
): Promise<boolean> {
  const { error } = await supabase.rpc('transition_shipment', {
    p_shipment_id: shipment.id,
    p_new_status: newStatus,
    p_note: note || null,
    p_idempotency_key: crypto.randomUUID(),
  });
  if (error) {
    showToast(error.message || 'خطا در به‌روزرسانی وضعیت', 'error');
    return false;
  }
  return true;
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  if (error) return 0;
  return count || 0;
}
