import { useState, useEffect } from 'react';
import { Mail, Bell, Send, Shield, User } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { UserSettings } from '../types';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwOk, setPwOk] = useState(false);

  useEffect(() => {
    api.get('/settings').then((r) => setSettings(r.data)).finally(() => setLoading(false));
  }, []);

  const saveSettings = async (patch: Partial<UserSettings>) => {
    if (!settings) return;
    const updated = { ...settings, ...patch };
    setSettings(updated);
    setSaving(true); setSaved(false);
    await api.put('/settings', updated);
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const changePassword = async () => {
    setPwError(''); setPwOk(false);
    if (pwForm.next !== pwForm.confirm) { setPwError('Пароли не совпадают'); return; }
    if (pwForm.next.length < 6) { setPwError('Минимум 6 символов'); return; }
    try {
      await api.put('/settings/password', { currentPassword: pwForm.current, newPassword: pwForm.next });
      setPwOk(true);
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      setPwError(err.response?.data?.error || 'Ошибка');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Настройки</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Управление аккаунтом и уведомлениями</p>
      </div>

      {/* Account */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-5 h-5 text-gray-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Аккаунт</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-1">Имя</p>
            <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Email</p>
            <p className="font-medium text-gray-900 dark:text-white">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Роль</p>
            <p className="font-medium text-gray-900 dark:text-white">{user?.role === 'ADMIN' ? 'Администратор' : 'Пользователь'}</p>
          </div>
        </div>
      </div>

      {/* Notification channels */}
      {settings && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-gray-500" />
              <h2 className="font-semibold text-gray-900 dark:text-white">Каналы уведомлений</h2>
            </div>
            {saved && <span className="text-sm text-green-600 dark:text-green-400">✓ Сохранено</span>}
            {saving && <span className="text-sm text-gray-400">Сохранение...</span>}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Email</p>
                  <p className="text-xs text-gray-400">{user?.email}</p>
                </div>
              </div>
              <Toggle checked={settings.emailEnabled} onChange={(v) => saveSettings({ emailEnabled: v })} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Push в браузере</p>
                  <p className="text-xs text-gray-400">Web Push уведомления</p>
                </div>
              </div>
              <Toggle checked={settings.pushEnabled} onChange={(v) => saveSettings({ pushEnabled: v })} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Send className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Telegram-бот</p>
                  <p className="text-xs text-gray-400">Подключите бота @CenoMonitorBot</p>
                </div>
              </div>
              <Toggle checked={settings.telegramEnabled} onChange={(v) => saveSettings({ telegramEnabled: v })} />
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
            <label className="text-sm font-medium text-gray-900 dark:text-white block mb-2">
              Порог скидки для уведомлений
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range" min={5} max={50} step={5}
                value={settings.discountThreshold}
                onChange={(e) => setSettings({ ...settings, discountThreshold: parseInt(e.target.value) })}
                onMouseUp={() => saveSettings({ discountThreshold: settings.discountThreshold })}
                onTouchEnd={() => saveSettings({ discountThreshold: settings.discountThreshold })}
                className="flex-1 accent-indigo-600"
              />
              <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400 w-12 text-right">
                {settings.discountThreshold}%
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Уведомлять при скидке больше {settings.discountThreshold}%</p>
          </div>
        </div>
      )}

      {/* Password */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-gray-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Изменить пароль</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Текущий пароль</label>
            <input type="password" className="input" value={pwForm.current} onChange={(e) => setPwForm((f) => ({ ...f, current: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Новый пароль</label>
            <input type="password" className="input" value={pwForm.next} onChange={(e) => setPwForm((f) => ({ ...f, next: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Повторите новый пароль</label>
            <input type="password" className="input" value={pwForm.confirm} onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))} />
          </div>
          {pwError && <p className="text-sm text-red-500">{pwError}</p>}
          {pwOk && <p className="text-sm text-green-600 dark:text-green-400">✓ Пароль изменён</p>}
          <button className="btn-primary" onClick={changePassword}>Изменить пароль</button>
        </div>
      </div>
    </div>
  );
}
