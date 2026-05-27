import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, TrendingDown, Bell, Banknote, ShoppingCart, ExternalLink, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { DashboardStats, Deal, TrackedItem } from '../types';

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string | number; color: string }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}

function DealCard({ deal }: { deal: Deal }) {
  return (
    <div className="card p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 dark:text-white text-sm leading-tight line-clamp-2">
            {deal.product.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{deal.store.name}</p>
        </div>
        {deal.discountPct && deal.discountPct > 0 && (
          <span className="flex-shrink-0 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
            −{deal.discountPct}%
          </span>
        )}
      </div>

      <div className="flex items-end justify-between">
        <div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">{deal.price.toLocaleString('ru-RU')} ₸</span>
          {deal.oldPrice && (
            <span className="ml-2 text-sm text-gray-400 line-through">{deal.oldPrice.toLocaleString('ru-RU')} ₸</span>
          )}
        </div>
        {deal.url ? (
          <a
            href={deal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Купить <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <ShoppingCart className="w-3 h-3" /> {deal.store.deliveryAvailable ? 'Доставка' : 'Самовывоз'}
          </span>
        )}
      </div>
    </div>
  );
}

function TrackedRow({ item }: { item: TrackedItem }) {
  const pct = item.currentPrice ? Math.round(((item.currentPrice - item.targetPrice) / item.targetPrice) * 100) : null;
  const progressPct = item.currentPrice
    ? Math.max(0, Math.min(100, 100 - ((item.currentPrice - item.targetPrice) / item.targetPrice) * 100))
    : 0;

  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.product.name}</p>
        <div className="mt-1 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">
          {item.currentPrice ? `${item.currentPrice.toLocaleString('ru-RU')} ₸` : '—'}
        </p>
        <p className="text-xs text-gray-400">цель: {item.targetPrice.toLocaleString('ru-RU')} ₸</p>
      </div>
      <span className={
        item.status === 'below' ? 'badge-below' :
        item.status === 'close' ? 'badge-close' : 'badge-above'
      }>
        {item.status === 'below' ? '✓ Ниже' : item.status === 'close' ? '≈ Близко' : pct !== null ? `+${pct}%` : '—'}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [tracked, setTracked] = useState<TrackedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/best-deals'),
      api.get('/tracked'),
    ]).then(([s, d, t]) => {
      setStats(s.data);
      setDeals(d.data.slice(0, 6));
      setTracked(t.data.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Дашборд</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Обзор цен и отслеживаемых товаров</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Star} label="Под наблюдением" value={stats?.trackedCount ?? 0} color="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" />
        <StatCard icon={TrendingDown} label="Лучших цен сегодня" value={stats?.bestPricesToday ?? 0} color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" />
        <StatCard icon={Bell} label="Уведомлений" value={stats?.unreadCount ?? 0} color="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-500" />
        <StatCard icon={Banknote} label="Экономия за месяц" value={`${(stats?.monthlySavings ?? 0).toLocaleString('ru-RU')} ₸`} color="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Best deals */}
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Лучшие предложения прямо сейчас</h2>
            <Link to="/search?sort=discount" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              Все <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {deals.length === 0 ? (
            <div className="card p-8 text-center text-gray-400">
              <TrendingDown className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>Нет актуальных скидок</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {deals.map((deal) => <DealCard key={deal.id} deal={deal} />)}
            </div>
          )}
        </div>

        {/* Tracked items */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Мои товары</h2>
            <Link to="/tracked" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              Все <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="card px-4">
            {tracked.length === 0 ? (
              <div className="py-8 text-center text-gray-400">
                <Star className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Нет отслеживаемых товаров</p>
                <Link to="/search" className="mt-2 inline-block text-sm text-indigo-600 hover:underline">
                  Найти товары →
                </Link>
              </div>
            ) : (
              tracked.map((item) => <TrackedRow key={item.id} item={item} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
