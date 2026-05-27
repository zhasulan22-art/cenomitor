import { useState, useEffect } from 'react';
import { RefreshCw, Store as StoreIcon, Users, Database, Play, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../api/client';
import { Store } from '../types';

interface AdminStats { productCount: number; storeCount: number; priceRecordCount: number; userCount: number; lastScrapedAt: string | null; }
interface AdminUser { id: number; email: string; name: string; role: string; createdAt: string; _count: { trackedItems: number }; }

function timeAgo(iso: string | null): string {
  if (!iso) return 'никогда';
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m} мин. назад`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ч. назад`;
  return `${Math.floor(h / 24)} дн. назад`;
}

export default function Admin() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [scraping, setScraping] = useState(false);
  const [scrapeMsg, setScrapeMsg] = useState('');
  const [tab, setTab] = useState<'overview' | 'stores' | 'users'>('overview');

  useEffect(() => {
    api.get('/admin/stats').then((r) => setStats(r.data));
    api.get('/admin/stores').then((r) => setStores(r.data));
    api.get('/admin/users').then((r) => setUsers(r.data));
  }, []);

  const triggerScrape = async () => {
    setScraping(true); setScrapeMsg('');
    await api.post('/admin/scrape');
    setScrapeMsg('Парсинг запущен в фоне. Данные обновятся через несколько минут.');
    setScraping(false);
  };

  const toggleStore = async (store: Store) => {
    await api.put(`/admin/stores/${store.id}`, { isActive: !store.isActive });
    setStores((prev) => prev.map((s) => (s.id === store.id ? { ...s, isActive: !s.isActive } : s)));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Администрирование</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Управление магазинами, парсерами и пользователями</p>
        </div>
        <button onClick={triggerScrape} disabled={scraping} className="btn-primary flex items-center gap-2">
          <Play className={`w-4 h-4 ${scraping ? 'animate-pulse' : ''}`} />
          {scraping ? 'Запускается...' : 'Запустить парсинг'}
        </button>
      </div>

      {scrapeMsg && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg text-sm">
          {scrapeMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
        {(['overview', 'stores', 'users'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === t ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            {t === 'overview' ? 'Обзор' : t === 'stores' ? 'Магазины' : 'Пользователи'}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Database, label: 'Товаров', value: stats.productCount, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' },
            { icon: StoreIcon, label: 'Магазинов', value: stats.storeCount, color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
            { icon: RefreshCw, label: 'Записей цен', value: stats.priceRecordCount.toLocaleString(), color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20' },
            { icon: Users, label: 'Пользователей', value: stats.userCount, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-5 flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
              </div>
            </div>
          ))}
          <div className="card p-4 col-span-2 md:col-span-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Последнее обновление данных: <span className="font-medium text-gray-900 dark:text-white">{timeAgo(stats.lastScrapedAt)}</span>
            </p>
          </div>
        </div>
      )}

      {/* Stores */}
      {tab === 'stores' && (
        <div className="space-y-3">
          {stores.map((store) => (
            <div key={store.id} className="card p-4 flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full flex-shrink-0 ${store.isActive ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white">{store.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {store.url} · Последний парсинг: {timeAgo(store.lastScrapedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-xs px-2 py-0.5 rounded-full ${store.isActive ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                  {store.isActive ? 'Активен' : 'Отключён'}
                </span>
                <button onClick={() => toggleStore(store)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  {store.isActive ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium">Пользователь</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden sm:table-cell">Роль</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden md:table-cell">Отслеживает</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden lg:table-cell">Зарегистрирован</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-900/30">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${user.role === 'ADMIN' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                      {user.role === 'ADMIN' ? 'Администратор' : 'Пользователь'}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-600 dark:text-gray-400">{user._count.trackedItems} товаров</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-400 text-xs">{new Date(user.createdAt).toLocaleDateString('ru-RU')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
