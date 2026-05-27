import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TrendingDown } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(email, password, name);
      navigate('/');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error || 'Произошла ошибка');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 mb-4 shadow-lg">
            <TrendingDown className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">ЦеноМонитор</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Семейный трекер цен в Казахстане</p>
        </div>

        <div className="card p-6 shadow-xl">
          {/* Tab switcher */}
          <div className="flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1 mb-5">
            {(['login', 'register'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === m ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}>
                {m === 'login' ? 'Войти' : 'Регистрация'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 mb-1 block">Имя</label>
                <input type="text" className="input" placeholder="Асель Нурланова" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            )}
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400 mb-1 block">Email</label>
              <input type="email" className="input" placeholder="email@example.kz" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400 mb-1 block">Пароль</label>
              <input type="password" className="input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>
            {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-base">
              {loading ? '...' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs text-gray-500 dark:text-gray-400 space-y-1">
              <p className="font-medium text-gray-600 dark:text-gray-300">Тестовые аккаунты:</p>
              <p>admin@cenomitor.kz / admin123</p>
              <p>asel@example.kz / user123</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
