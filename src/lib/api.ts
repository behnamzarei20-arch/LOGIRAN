import { supabase } from '@/lib/supabase';
import { showToast } from '@/components/ui/Toast';

export type ShipmentTransitionAction =
  | 'accept'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancel';

export async function transitionShipmentStatus(
  shipmentId: string,
  action: ShipmentTransitionAction,
  idempotencyKey: string,
  reason?: string
): Promise<boolean> {
  if (!idempotencyKey.trim()) {
    showToast('شناسه یکتای عملیات الزامی است', 'error');
    return false;
  }

  const { error } = await supabase.functions.invoke('shipment-operations', {
    body: {
      shipment_id: shipmentId,
      action,
      ...(reason !== undefined ? { reason } : {}),
    },
    headers: { 'Idempotency-Key': idempotencyKey },
  });

  if (error) {
    showToast('خطا در تغییر وضعیت حمل', 'error');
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
