import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Search, Star, Grid3X3,
  Bell, Settings, ShieldCheck, TrendingDown, X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Дашборд' },
  { to: '/search', icon: Search, label: 'Поиск цен' },
  { to: '/tracked', icon: Star, label: 'Отслеживаемые' },
  { to: '/categories', icon: Grid3X3, label: 'Категории' },
  { to: '/notifications', icon: Bell, label: 'Уведомления' },
  { to: '/settings', icon: Settings, label: 'Настройки' },
];

interface Props { open: boolean; onClose: () => void; }

export default function Sidebar({ open, onClose }: Props) {
  const { user } = useAuth();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={onClose} />
      )}
      <aside className={`
        fixed top-0 left-0 h-full w-64 z-30 flex flex-col
        bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
        transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-6 h-6 text-indigo-600" />
            <span className="font-bold text-gray-900 dark:text-white text-lg">ЦеноМонитор</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'}
              `}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </NavLink>
          ))}
          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors mt-2
                ${isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'}
              `}
            >
              <ShieldCheck className="w-5 h-5 flex-shrink-0" />
              Администрирование
            </NavLink>
          )}
        </nav>

        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-400">
            <div className="font-medium text-gray-600 dark:text-gray-300 truncate">{user?.name}</div>
            <div className="truncate">{user?.email}</div>
          </div>
        </div>
      </aside>
    </>
  );
}
