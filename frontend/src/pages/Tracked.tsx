import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Pencil, Trash2, Check, X, Search } from 'lucide-react';
import api from '../api/client';
import { TrackedItem, TrackedStatus } from '../types';

const statusLabel: Record<TrackedStatus, string> = {
  below: 'Ниже цели',
  close: 'Близко (±10%)',
  above: 'Выше цели',
  unknown: 'Нет данных',
};

function StatusBadge({ status }: { status: TrackedStatus }) {
  const cls = status === 'below' ? 'badge-below' : status === 'close' ? 'badge-close' : 'badge-above';
  return <span className={cls}>{statusLabel[status]}</span>;
}

function EditModal({
  item, onClose, onSave,
}: { item: TrackedItem; onClose: () => void; onSave: (id: number, targetPrice: number) => void }) {
  const [price, setPrice] = useState(String(item.targetPrice));
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    await api.put(`/tracked/${item.id}`, { targetPrice: parseFloat(price) });
    onSave(item.id, parseFloat(price));
    onClose();
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Изменить целевую цену</h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-1">{item.product.name}</p>
        <label className="text-xs text-gray-500 mb-1 block">Целевая цена (₸)</label>
        <input type="number" className="input mb-4" value={price} onChange={(e) => setPrice(e.target.value)} autoFocus />
        <div className="flex gap-2">
          <button className="btn-secondary flex-1" onClick={onClose}>Отмена</button>
          <button className="btn-primary flex-1" onClick={save} disabled={loading || !price}>Сохранить</button>
        </div>
      </div>
    </div>
  );
}

export default function Tracked() {
  const [items, setItems] = useState<TrackedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TrackedItem | null>(null);
  const [filter, setFilter] = useState<TrackedStatus | 'all'>('all');

  useEffect(() => {
    api.get('/tracked').then((r) => setItems(r.data)).finally(() => setLoading(false));
  }, []);

  const deleteItem = async (id: number) => {
    if (!confirm('Удалить из отслеживания?')) return;
    await api.delete(`/tracked/${id}`);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const onSave = (id: number, targetPrice: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, targetPrice } : i)));
  };

  const filtered = filter === 'all' ? items : items.filter((i) => i.status === filter);

  const counts = items.reduce(
    (acc, i) => { acc[i.status] = (acc[i.status] || 0) + 1; return acc; },
    {} as Record<TrackedStatus, number>
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {editing && <EditModal item={editing} onClose={() => setEditing(null)} onSave={onSave} />}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Отслеживаемые товары</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{items.length} из 100 слотов</p>
        </div>
        <Link to="/search" className="btn-primary flex items-center gap-2">
          <Search className="w-4 h-4" /> Добавить товар
        </Link>
      </div>

      {/* Filter tabs */}
      {items.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {(['all', 'below', 'close', 'above'] as const).map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === s ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
              {s === 'all' ? `Все (${items.length})` : `${statusLabel[s]} (${counts[s] || 0})`}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Star className="w-14 h-14 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            {items.length === 0 ? 'Нет отслеживаемых товаров' : 'Нет товаров с этим статусом'}
          </p>
          {items.length === 0 && (
            <Link to="/search" className="mt-3 inline-block btn-primary">Найти товары</Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const pct = item.currentPrice
              ? Math.round(((item.currentPrice - item.targetPrice) / item.targetPrice) * 100)
              : null;
            const progress = item.currentPrice
              ? Math.max(0, Math.min(100, 100 - ((item.currentPrice - item.targetPrice) / item.targetPrice) * 100))
              : 0;

            return (
              <div key={item.id} className="card p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white leading-tight">{item.product.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.product.category} · {item.product.unit}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-400">Текущая цена</p>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {item.currentPrice ? `${item.currentPrice.toLocaleString('ru-RU')} ₸` : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Целевая цена</p>
                        <p className="font-semibold text-indigo-600 dark:text-indigo-400">{item.targetPrice.toLocaleString('ru-RU')} ₸</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Магазин</p>
                        <p className="font-medium text-gray-700 dark:text-gray-300">{item.store?.name ?? 'Любой'}</p>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>Прогресс к цели</span>
                        {pct !== null && <span className={pct > 0 ? 'text-red-500' : 'text-green-500'}>{pct > 0 ? `+${pct}%` : `${pct}%`}</span>}
                      </div>
                      <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${item.status === 'below' ? 'bg-green-500' : item.status === 'close' ? 'bg-yellow-500' : 'bg-indigo-400'}`}
                          style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    {/* Available stores */}
                    {item.availableAt.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.availableAt.slice(0, 4).map((p) => (
                          <span key={p.storeId} className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">
                            {p.storeName}: {p.price.toLocaleString('ru-RU')} ₸
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 flex-shrink-0">
                    <button onClick={() => setEditing(item)} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-indigo-600 transition-colors" aria-label="Редактировать">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteItem(item.id)} className="p-2 rounded-lg text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors" aria-label="Удалить">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
