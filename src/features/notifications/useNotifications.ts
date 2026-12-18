import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  related_id: string | null;
  is_read: boolean;
  created_at: string;
};

export function useNotifications() {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!profile?.id) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('notifications')
      .select('id,type,title,body,related_id,is_read,created_at')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(100);
    if (queryError) {
      setError('دریافت اعلان‌ها انجام نشد.');
    } else {
      setNotifications((data ?? []) as AppNotification[]);
    }
    setLoading(false);
  }, [profile?.id]);

  useEffect(() => { void refresh(); }, [refresh]);

  const markRead = useCallback(async (notificationId: string) => {
    const { data, error: rpcError } = await supabase.rpc('mark_notification_read', {
      p_notification_id: notificationId,
    });
    if (rpcError || data !== true) {
      throw new Error(rpcError?.message || 'ثبت وضعیت خوانده‌شدن اعلان انجام نشد.');
    }
    setNotifications(current => current.map(item => item.id === notificationId ? { ...item, is_read: true } : item));
  }, []);

  const unreadCount = notifications.reduce((count, item) => count + (item.is_read ? 0 : 1), 0);
  return { notifications, unreadCount, loading, error, refresh, markRead };
}
