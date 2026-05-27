import axios, { InternalAxiosRequestConfig } from 'axios';
import * as mock from './mockData';

const DEMO = import.meta.env.VITE_DEMO_MODE === 'true';

const api = axios.create({ baseURL: '/api' });

if (DEMO) {
  // Auto-login demo user
  if (!localStorage.getItem('token')) {
    localStorage.setItem('token', mock.DEMO_TOKEN);
    localStorage.setItem('user', JSON.stringify(mock.DEMO_USER));
  }

  // Replace the adapter so no real HTTP requests are made
  api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    await new Promise((r) => setTimeout(r, 80)); // feel of a real API
    const url = config.url ?? '';
    const method = (config.method ?? 'get').toLowerCase();
    const body = config.data ? JSON.parse(config.data) : {};

    const data = resolveDemo(url, method, body);
    return { data, status: 200, statusText: 'OK', headers: {}, config, request: {} };
  };
}

function resolveDemo(url: string, method: string, body: Record<string, unknown>): unknown {
  // Auth
  if (url === '/auth/me') return { ...mock.DEMO_USER, settings: mock.settings };
  if (url === '/auth/login' || url === '/auth/register')
    return { token: mock.DEMO_TOKEN, user: mock.DEMO_USER };

  // Dashboard
  if (url === '/dashboard/stats') return mock.dashboardStats;
  if (url === '/dashboard/best-deals') return mock.bestDeals;

  // Stores
  if (url === '/stores') return mock.stores;
  if (url.startsWith('/stores/')) return mock.stores.find((s) => s.id === +url.split('/')[2]);

  // Products
  if (url === '/products/categories') return mock.categories;
  if (url.match(/^\/products\/\d+\/history/)) {
    const id = parseInt(url.split('/')[2]);
    const days = parseInt(new URL('http://x' + url).searchParams.get('days') ?? '30');
    return mock.getHistory(id, days);
  }
  if (url.match(/^\/products\/\d+$/)) {
    const id = parseInt(url.split('/')[2]);
    return mock.products.find((p) => p.id === id);
  }
  if (url.startsWith('/products')) {
    const params = new URL('http://x' + url).searchParams;
    const q = params.get('q')?.toLowerCase() ?? '';
    const category = params.get('category') ?? '';
    const sort = params.get('sort') ?? 'price_asc';
    let res = mock.products.filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || (p.brand ?? '').toLowerCase().includes(q)) &&
      (!category || p.category === category)
    );
    if (sort === 'price_asc') res = [...res].sort((a, b) => a.minPrice - b.minPrice);
    if (sort === 'price_desc') res = [...res].sort((a, b) => b.minPrice - a.minPrice);
    if (sort === 'discount') res = [...res].sort((a, b) => {
      const da = Math.max(...a.prices.map((p) => p.discountPct ?? 0));
      const db = Math.max(...b.prices.map((p) => p.discountPct ?? 0));
      return db - da;
    });
    return res;
  }

  // Tracked
  if (url === '/tracked' && method === 'get') return mock.trackedItems;
  if (url === '/tracked' && method === 'post') {
    const prod = mock.products.find((p) => p.id === body.productId);
    if (!prod) return { error: 'Товар не найден' };
    return { id: Date.now(), userId: 1, ...body, isActive: true, createdAt: new Date().toISOString(), product: prod, store: mock.stores.find((s) => s.id === body.storeId) ?? null, currentPrice: prod.minPrice, status: 'above', availableAt: prod.prices };
  }
  if (url.match(/^\/tracked\/\d+$/) && method === 'put') return { ok: true };
  if (url.match(/^\/tracked\/\d+$/) && method === 'delete') return { ok: true };

  // Notifications
  if (url === '/notifications/unread-count') return { count: mock.notifications.filter((n) => !n.readAt).length };
  if (url === '/notifications' && method === 'get') return mock.notifications;
  if (url.match(/^\/notifications\/\d+\/read$/)) return { ok: true };
  if (url === '/notifications/read-all') return { ok: true };

  // Settings
  if (url === '/settings' && method === 'get') return mock.settings;
  if (url === '/settings' && method === 'put') return { ...mock.settings, ...body };
  if (url === '/settings/password') return { ok: true };

  // Admin
  if (url === '/admin/stats') return mock.adminStats;
  if (url === '/admin/stores') return mock.stores.map((s) => ({ ...s, _count: { priceRecords: 91 * mock.products.length } }));
  if (url.match(/^\/admin\/stores\/\d+$/) && method === 'put') return { ok: true };
  if (url === '/admin/scrape') return { message: 'Парсинг запущен (демо-режим)' };
  if (url === '/admin/users') return mock.adminUsers;

  return {};
}

// In production mode, attach JWT and handle 401
if (!DEMO) {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  api.interceptors.response.use(
    (r) => r,
    (err) => {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      return Promise.reject(err);
    }
  );
}

export default api;
