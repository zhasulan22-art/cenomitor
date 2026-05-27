import { useState, useEffect, useCallback } from 'react';
import { Search as SearchIcon, SlidersHorizontal, ExternalLink, Star, ChevronDown, ChevronUp, X } from 'lucide-react';
import api from '../api/client';
import { ProductWithPrices, Store, PriceHistory } from '../types';
import PriceChart from '../components/PriceChart';
import PriceBarChart from '../components/PriceBarChart';

const CATEGORIES = ['Молочные продукты', 'Крупы и бобовые', 'Мясо и птица', 'Овощи и фрукты', 'Хлеб и выпечка', 'Напитки', 'Бытовая химия'];
const SORTS = [
  { value: 'price_asc', label: 'Цена ↑' },
  { value: 'price_desc', label: 'Цена ↓' },
  { value: 'discount', label: 'Скидка' },
];

function TrackModal({ product, onClose }: { product: ProductWithPrices; onClose: () => void }) {
  const [targetPrice, setTargetPrice] = useState(String(product.minPrice));
  const [storeId, setStoreId] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setLoading(true); setError('');
    try {
      await api.post('/tracked', { productId: product.id, targetPrice: parseFloat(targetPrice), storeId: storeId ? parseInt(storeId) : null });
      setDone(true);
      setTimeout(onClose, 1200);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      setError(err.response?.data?.error || 'Ошибка');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Добавить в отслеживание</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">{product.name}</p>
        {done ? (
          <div className="text-center py-4 text-green-600 dark:text-green-400 font-medium">✓ Добавлено!</div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Целевая цена (₸)</label>
              <input type="number" className="input" value={targetPrice} onChange={(e) => setTargetPrice(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Магазин (любой)</label>
              <select className="input" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
                <option value="">Любой магазин</option>
                {product.prices.map((p) => (
                  <option key={p.storeId} value={p.storeId}>{p.storeName}</option>
                ))}
              </select>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <div className="flex gap-2 pt-1">
              <button className="btn-secondary flex-1" onClick={onClose}>Отмена</button>
              <button className="btn-primary flex-1" onClick={submit} disabled={loading || !targetPrice}>
                {loading ? '...' : 'Следить'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: ProductWithPrices }) {
  const [expanded, setExpanded] = useState(false);
  const [history, setHistory] = useState<PriceHistory[]>([]);
  const [histDays, setHistDays] = useState(30);
  const [tracking, setTracking] = useState(false);

  const loadHistory = async (days: number) => {
    const { data } = await api.get(`/products/${product.id}/history?days=${days}`);
    setHistory(data);
  };

  const toggleExpand = async () => {
    if (!expanded) await loadHistory(histDays);
    setExpanded((v) => !v);
  };

  const changeHistDays = async (d: number) => {
    setHistDays(d);
    await loadHistory(d);
  };

  const sorted = [...product.prices].sort((a, b) => a.price - b.price);
  const best = sorted[0];

  return (
    <>
      {tracking && <TrackModal product={product} onClose={() => setTracking(false)} />}
      <div className="card overflow-hidden">
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 dark:text-white leading-tight">{product.name}</p>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                {product.brand && <span className="text-xs text-gray-400">{product.brand}</span>}
                <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded">{product.category}</span>
                {product.unit && <span className="text-xs text-gray-400">{product.unit}</span>}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-lg font-bold text-gray-900 dark:text-white">{best?.price.toLocaleString('ru-RU')} ₸</div>
              {product.prices.length > 1 && (
                <div className="text-xs text-gray-400">до {product.maxPrice.toLocaleString('ru-RU')} ₸</div>
              )}
            </div>
          </div>

          {/* Price tags */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sorted.map((p) => (
              <div key={p.storeId} className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${p.storeId === best?.storeId ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 ring-1 ring-green-300 dark:ring-green-800' : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                {p.storeId === best?.storeId && <span className="text-green-500">✓</span>}
                <span className="font-medium">{p.storeName}</span>
                <span>{p.price.toLocaleString('ru-RU')} ₸</span>
                {p.discountPct && p.discountPct > 0 && (
                  <span className="bg-green-500 text-white px-1 rounded text-[10px]">−{p.discountPct}%</span>
                )}
                {!p.inStock && <span className="text-red-400">(нет)</span>}
              </div>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <button onClick={() => setTracking(true)} className="flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
              <Star className="w-4 h-4" /> Следить
            </button>
            <button onClick={toggleExpand} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 ml-auto">
              История цены {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="border-t border-gray-100 dark:border-gray-800 p-4 bg-gray-50 dark:bg-gray-900/50">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-gray-500">Период:</span>
              {[7, 30, 90].map((d) => (
                <button key={d} onClick={() => changeHistDays(d)}
                  className={`text-xs px-2 py-0.5 rounded ${histDays === d ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'}`}>
                  {d} дн.
                </button>
              ))}
            </div>
            <PriceChart history={history} days={histDays} />
            <div className="mt-4">
              <p className="text-xs text-gray-500 mb-2">Сравнение по магазинам</p>
              <PriceBarChart prices={sorted.map((p) => ({ storeName: p.storeName, price: p.price, inStock: p.inStock }))} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default function Search() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('price_asc');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [storeId, setStoreId] = useState('');
  const [stores, setStores] = useState<Store[]>([]);
  const [results, setResults] = useState<ProductWithPrices[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { api.get('/stores').then((r) => setStores(r.data)); }, []);

  const search = useCallback(async () => {
    setLoading(true); setSearched(true);
    const params = new URLSearchParams({ sort });
    if (query) params.set('q', query);
    if (category) params.set('category', category);
    if (storeId) params.set('storeId', storeId);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    try {
      const { data } = await api.get(`/products?${params}`);
      setResults(data);
    } finally { setLoading(false); }
  }, [query, category, sort, storeId, minPrice, maxPrice]);

  const clearFilters = () => { setCategory(''); setStoreId(''); setMinPrice(''); setMaxPrice(''); };

  const hasFilters = !!(category || storeId || minPrice || maxPrice);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Поиск цен</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Сравните цены в Kaspi, Arbuz, Magnum и других магазинах</p>
      </div>

      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Молоко, гречка, стиральный порошок..."
            className="input pl-10 text-base py-3"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
          />
        </div>
        <button onClick={() => setShowFilters((v) => !v)} className={`btn-secondary flex items-center gap-2 ${hasFilters ? 'ring-2 ring-indigo-400' : ''}`}>
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Фильтры</span>
          {hasFilters && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
        </button>
        <button onClick={search} disabled={loading} className="btn-primary px-6">
          {loading ? '...' : 'Найти'}
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="card p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Категория</label>
            <select className="input text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Все</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Магазин</label>
            <select className="input text-sm" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
              <option value="">Все</option>
              {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Цена от (₸)</label>
            <input type="number" className="input text-sm" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Цена до (₸)</label>
            <input type="number" className="input text-sm" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="∞" />
          </div>
          {hasFilters && (
            <div className="col-span-2 md:col-span-4">
              <button onClick={clearFilters} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
                <X className="w-4 h-4" /> Сбросить фильтры
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sort */}
      {searched && (
        <div className="flex items-center justify-between flex-wrap gap-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {loading ? 'Поиск...' : `Найдено: ${results.length} товаров`}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Сортировка:</span>
            {SORTS.map((s) => (
              <button key={s.value} onClick={() => { setSort(s.value); search(); }}
                className={`text-sm px-3 py-1 rounded-lg border ${sort === s.value ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category shortcuts (before search) */}
      {!searched && (
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Или выберите категорию:</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button key={c} onClick={() => { setCategory(c); search(); }}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 transition-colors">
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
        </div>
      )}
      {!loading && searched && results.length === 0 && (
        <div className="card p-12 text-center text-gray-400">
          <SearchIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Товары не найдены</p>
          <p className="text-sm mt-1">Попробуйте изменить запрос или сбросить фильтры</p>
        </div>
      )}
      {!loading && results.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
