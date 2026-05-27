import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBasket } from 'lucide-react';
import api from '../api/client';
import { Category } from '../types';

const ICONS: Record<string, string> = {
  'Молочные продукты': '🥛',
  'Крупы и бобовые': '🌾',
  'Мясо и птица': '🥩',
  'Овощи и фрукты': '🥦',
  'Хлеб и выпечка': '🍞',
  'Напитки': '🧃',
  'Бытовая химия': '🧴',
};

const COLORS: Record<string, string> = {
  'Молочные продукты': 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30',
  'Крупы и бобовые': 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/30',
  'Мясо и птица': 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30',
  'Овощи и фрукты': 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30',
  'Хлеб и выпечка': 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/30',
  'Напитки': 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-200 dark:border-cyan-800 hover:bg-cyan-100 dark:hover:bg-cyan-900/30',
  'Бытовая химия': 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/30',
};

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/products/categories').then((r) => setCategories(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Категории</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Выберите категорию для просмотра цен</p>
      </div>

      {categories.length === 0 ? (
        <div className="card p-12 text-center">
          <ShoppingBasket className="w-14 h-14 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
          <p className="text-gray-500">Нет данных. Запустите сидирование базы данных.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/search?category=${encodeURIComponent(cat.name)}`)}
              className={`flex flex-col items-center gap-3 p-5 rounded-xl border transition-all text-left cursor-pointer ${COLORS[cat.name] ?? 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <span className="text-4xl" role="img" aria-label={cat.name}>
                {ICONS[cat.name] ?? '🛒'}
              </span>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm leading-tight">{cat.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{cat.count} товаров</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
