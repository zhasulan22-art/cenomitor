export interface User {
  id: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'MEMBER';
}

export interface UserSettings {
  id: number;
  userId: number;
  emailEnabled: boolean;
  pushEnabled: boolean;
  telegramEnabled: boolean;
  discountThreshold: number;
  telegramChatId: string | null;
}

export interface Store {
  id: number;
  name: string;
  url: string;
  city: string;
  deliveryAvailable: boolean;
  isActive: boolean;
  lastScrapedAt: string | null;
}

export interface Product {
  id: number;
  name: string;
  brand: string | null;
  category: string;
  unit: string | null;
  imageUrl: string | null;
}

export interface PriceEntry {
  storeId: number;
  storeName: string;
  deliveryAvailable: boolean;
  price: number;
  oldPrice: number | null;
  discountPct: number | null;
  inStock: boolean;
  url: string | null;
  scrapedAt: string;
}

export interface ProductWithPrices extends Product {
  prices: PriceEntry[];
  minPrice: number;
  maxPrice: number;
}

export interface PriceHistoryPoint {
  date: string;
  price: number;
}

export interface PriceHistory {
  storeId: number;
  storeName: string;
  data: PriceHistoryPoint[];
}

export type TrackedStatus = 'below' | 'close' | 'above' | 'unknown';

export interface TrackedItem {
  id: number;
  userId: number;
  productId: number;
  storeId: number | null;
  targetPrice: number;
  isActive: boolean;
  createdAt: string;
  product: Product;
  store: Store | null;
  currentPrice: number | null;
  status: TrackedStatus;
  availableAt: (PriceEntry & { store: Pick<Store, 'id' | 'name'> })[];
}

export type NotifType = 'PRICE_DROP' | 'TARGET_REACHED' | 'PRICE_RISE' | 'DISCOUNT_ALERT';

export interface Notification {
  id: number;
  userId: number;
  trackedItemId: number | null;
  type: NotifType;
  message: string;
  price: number | null;
  storeId: number | null;
  sentAt: string;
  readAt: string | null;
  store: Pick<Store, 'id' | 'name'> | null;
  trackedItem: { product: Pick<Product, 'id' | 'name' | 'unit'> } | null;
}

export interface DashboardStats {
  trackedCount: number;
  unreadCount: number;
  bestPricesToday: number;
  monthlySavings: number;
}

export interface Deal {
  id: number;
  product: Product;
  store: Pick<Store, 'id' | 'name' | 'deliveryAvailable'>;
  price: number;
  oldPrice: number | null;
  discountPct: number | null;
  url: string | null;
  scrapedAt: string;
}

export interface Category {
  name: string;
  count: number;
}
