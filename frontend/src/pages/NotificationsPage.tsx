import { useState, useEffect } from 'react';
import { Bell, TrendingDown, TrendingUp, Target, Tag, Check, CheckCheck } from 'lucide-react';
import api from '../api/client';
import { Notification, NotifType } from '../types';

const TYPE_CONFIG: Record<NotifType, { icon: React.ElementType; label: string; color: string }> = {
  PRICE_DROP: { icon: TrendingDown, label: 'Снижение цены', color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20' },
  TARGET_REACHED: { icon: Target, label: 'Цель достигнута', color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20' },
  PRICE_RISE: { icon: TrendingUp, label: 'Рост цены', color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20' },
  DISCOUNT_ALERT: { icon: Tag, label: 'Скидка', color: 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20' },
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m} мин. назад`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ч. назад`;
  const d = Math.floor(h / 24);
  return `${d} дн. назад`;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<NotifType | 'all'>('all');

  useEffect(() => {
    api.get('/notifications').then((r) => setNotifications(r.data)).finally(() => setLoading(false));
  }, []);

  const markRead = async (id: number) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n)));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
  };

  const unreadCount = notifications.filter((n) => !n.readAt).length;
  const filtered = typeFilter === 'all' ? notifications : notifications.filter((n) => n.type === typeFilter);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Уведомления</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {unreadCount > 0 ? `${unreadCount} непрочитанных` : 'Все прочитаны'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary flex items-center gap-2 text-sm">
            <CheckCheck className="w-4 h-4" /> Прочитать все
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'TARGET_REACHED', 'PRICE_DROP', 'DISCOUNT_ALERT', 'PRICE_RISE'] as const).map((t) => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${typeFilter === t ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
            {t === 'all' ? 'Все' : TYPE_CONFIG[t].label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell className="w-14 h-14 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
          <p className="text-gray-500 dark:text-gray-400">Нет уведомлений</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((notif) => {
            const cfg = TYPE_CONFIG[notif.type];
            const Icon = cfg.icon;
            const isUnread = !notif.readAt;

            return (
              <div key={notif.id} className={`card px-4 py-3 flex items-start gap-3 transition-all ${isUnread ? 'ring-1 ring-indigo-200 dark:ring-indigo-800' : ''}`}>
                <div className={`w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center ${cfg.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${isUnread ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                    {notif.message}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-400">{timeAgo(notif.sentAt)}</span>
                    {notif.store && <span className="text-xs text-gray-400">· {notif.store.name}</span>}
                    {notif.price && (
                      <span className="text-xs font-medium text-green-600 dark:text-green-400">{notif.price.toLocaleString('ru-RU')} ₸</span>
                    )}
                  </div>
                </div>
                {isUnread && (
                  <button onClick={() => markRead(notif.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors flex-shrink-0"
                    aria-label="Отметить как прочитанное">
                    <Check className="w-4 h-4" />
                  </button>
                )}
                {!isUnread && (
                  <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0 mt-2" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
