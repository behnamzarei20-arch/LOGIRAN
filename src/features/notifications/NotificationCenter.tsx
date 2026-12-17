import { useState } from 'react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';
import { useNotifications, type AppNotification } from '@/features/notifications/useNotifications';

type Props = {
  notifications: AppNotification[];
  loading: boolean;
  error?: string;
  onRefresh: () => void;
  onMarkRead: (id: string) => Promise<void>;
};

export function NotificationCenter({ notifications, loading, error, onRefresh, onMarkRead }: Props) {
  const [busyId, setBusyId] = useState('');
  const [message, setMessage] = useState('');
  const formatDate = (value: string) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  const titleMap: Record<string, string> = {
    accepted: 'پیشنهاد شما پذیرفته شد',
    picked_up: 'بارگیری بار تأیید شد',
    in_transit: 'حمل بار آغاز شد',
    delivered: 'راننده تحویل بار را اعلام کرد',
    completed: 'تحویل بار تأیید شد',
    cancelled: 'حمل بار لغو شد',
    offer_received: 'پیشنهاد جدید برای اعلام بار',
    offer_accepted: 'پیشنهاد شما پذیرفته شد',
    shipment_status_update: 'به‌روزرسانی وضعیت حمل',
  };
  const titleFor = (item: AppNotification) => titleMap[item.title] || item.title || 'اعلان جدید';

  const mark = async (item: AppNotification) => {
    if (item.is_read) return;
    setBusyId(item.id);
    setMessage('');
    try {
      await onMarkRead(item.id);
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : 'ثبت وضعیت اعلان انجام نشد.');
    } finally {
      setBusyId('');
    }
  };

  return <section dir="rtl" className="space-y-3">
    <div className="flex items-center justify-between gap-3">
      <div><h2 className="text-lg font-black">اعلان‌های سامانه</h2><p className="mt-1 text-xs text-gray-500">پیام‌های مربوط به پیشنهاد و وضعیت حمل در این بخش ثبت می‌شوند.</p></div>
      <button type="button" onClick={onRefresh} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold disabled:opacity-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''}/>تازه‌سازی</button>
    </div>
    {(error || message) && <p role="status" className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-700">{message || error}</p>}
    {loading ? <div className="rounded-2xl bg-white p-8 text-center text-sm text-gray-500">در حال دریافت اعلان‌ها...</div>
      : notifications.length === 0 ? <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center"><Bell className="mx-auto h-8 w-8 text-gray-400"/><p className="mt-3 text-sm font-bold text-gray-700">اعلان جدیدی ندارید.</p></div>
      : notifications.map(item => <article key={item.id} className={`rounded-xl border p-4 ${item.is_read ? 'border-gray-100 bg-white' : 'border-orange-200 bg-orange-50'}`}>
        <div className="flex items-start gap-3">
          <Bell className={`mt-0.5 h-5 w-5 shrink-0 ${item.is_read ? 'text-gray-400' : 'text-orange-600'}`}/>
          <div className="min-w-0 flex-1">
            <b className="block text-sm text-gray-900">{titleFor(item)}</b>
            {item.body && <p className="mt-1 text-xs leading-6 text-gray-600">{item.body}</p>}
            <span className="mt-2 block text-[11px] text-gray-400">{formatDate(item.created_at)}</span>
          </div>
          {!item.is_read && <button type="button" disabled={busyId === item.id} onClick={() => void mark(item)} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2 py-1.5 text-[10px] font-bold text-orange-800 disabled:opacity-50"><CheckCheck size={13}/>{busyId === item.id ? '...' : 'خواندم'}</button>}
        </div>
      </article>)}
  </section>;
}

export function LiveNotificationCenter() {
  const state = useNotifications();
  return <NotificationCenter
    notifications={state.notifications}
    loading={state.loading}
    error={state.error}
    onRefresh={state.refresh}
    onMarkRead={state.markRead}
  />;
}
