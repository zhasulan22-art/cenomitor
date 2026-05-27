// Deterministic price variation using sine — consistent across reloads
function price(base: number, seed: number, dayOffset = 0) {
  const v = base + Math.sin(seed * 1.7 + dayOffset * 0.3) * base * 0.12;
  return Math.round(v / 10) * 10;
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(10, 0, 0, 0);
  return d.toISOString();
}

export const DEMO_USER = { id: 1, email: 'demo@cenomitor.kz', name: 'Асель Нурланова', role: 'ADMIN' as const };
export const DEMO_TOKEN = 'demo-token-ghpages';

export const stores = [
  { id: 1, name: 'Kaspi Магазин', url: 'https://kaspi.kz',   city: 'Алматы', deliveryAvailable: true,  isActive: true, lastScrapedAt: daysAgo(0) },
  { id: 2, name: 'Arbuz.kz',      url: 'https://arbuz.kz',   city: 'Алматы', deliveryAvailable: true,  isActive: true, lastScrapedAt: daysAgo(0) },
  { id: 3, name: 'Magnum',         url: 'https://magnum.kz',  city: 'Алматы', deliveryAvailable: true,  isActive: true, lastScrapedAt: daysAgo(0) },
  { id: 4, name: 'Small',          url: 'https://small.kz',   city: 'Алматы', deliveryAvailable: false, isActive: true, lastScrapedAt: daysAgo(1) },
];

type ProductDef = { id: number; name: string; brand?: string; category: string; unit: string; base: number[] };

const productDefs: ProductDef[] = [
  { id:  1, name: 'Молоко Фудмастер 1л',          brand: 'Фудмастер',      category: 'Молочные продукты', unit: '1л',    base: [380, 395, 410, 370] },
  { id:  2, name: 'Молоко Lactel 1л',              brand: 'Lactel',          category: 'Молочные продукты', unit: '1л',    base: [490, 470, 510, 480] },
  { id:  3, name: 'Кефир Адал 1л',                 brand: 'Адал',            category: 'Молочные продукты', unit: '1л',    base: [340, 360, 330, 350] },
  { id:  4, name: 'Масло сливочное Lurpak 200г',   brand: 'Lurpak',          category: 'Молочные продукты', unit: '200г',  base: [1850,1990,1800,1950] },
  { id:  5, name: 'Яйца C1 10шт',                                            category: 'Молочные продукты', unit: '10шт',  base: [690, 710, 680, 700] },
  { id:  6, name: 'Сыр Российский 500г',           brand: 'Молочный союз',  category: 'Молочные продукты', unit: '500г',  base: [1490,1550,1420,1480] },
  { id:  7, name: 'Гречка Агро-Альянс 1кг',        brand: 'Агро-Альянс',    category: 'Крупы и бобовые',   unit: '1кг',   base: [490, 510, 480, 500] },
  { id:  8, name: 'Рис Mistral Краснодарский 1кг', brand: 'Mistral',         category: 'Крупы и бобовые',   unit: '1кг',   base: [580, 560, 590, 570] },
  { id:  9, name: 'Овсянка Геркулес 500г',         brand: 'Геркулес',        category: 'Крупы и бобовые',   unit: '500г',  base: [320, 310, 330, 315] },
  { id: 10, name: 'Сахар 1кг',                                               category: 'Крупы и бобовые',   unit: '1кг',   base: [380, 370, 390, 375] },
  { id: 11, name: 'Масло подсолнечное 1л',         brand: 'Золотая семечка', category: 'Крупы и бобовые',   unit: '1л',    base: [780, 760, 790, 770] },
  { id: 12, name: 'Макароны Barilla 500г',          brand: 'Barilla',         category: 'Крупы и бобовые',   unit: '500г',  base: [590, 610, 580, 600] },
  { id: 13, name: 'Курица охлажденная 1кг',         brand: 'Алель',           category: 'Мясо и птица',      unit: '1кг',   base: [1290,1350,1270,1320] },
  { id: 14, name: 'Фарш говяжий 500г',              brand: 'Фермер',          category: 'Мясо и птица',      unit: '500г',  base: [1490,1520,1450,1480] },
  { id: 15, name: 'Колбаса Докторская 400г',        brand: 'Мясной дом',      category: 'Мясо и птица',      unit: '400г',  base: [890, 910, 870, 895] },
  { id: 16, name: 'Картофель 2кг',                                            category: 'Овощи и фрукты',    unit: '2кг',   base: [490, 450, 510, 470] },
  { id: 17, name: 'Морковь 1кг',                                              category: 'Овощи и фрукты',    unit: '1кг',   base: [250, 230, 260, 240] },
  { id: 18, name: 'Яблоки Голден 1кг',                                        category: 'Овощи и фрукты',    unit: '1кг',   base: [680, 650, 700, 660] },
  { id: 19, name: 'Томаты 1кг',                                               category: 'Овощи и фрукты',    unit: '1кг',   base: [790, 820, 770, 800] },
  { id: 20, name: 'Хлеб белый нарезной',            brand: 'Мажарик',         category: 'Хлеб и выпечка',    unit: '400г',  base: [220, 210, 230, 215] },
  { id: 21, name: 'Батон нарезной',                 brand: 'Мажарик',         category: 'Хлеб и выпечка',    unit: '350г',  base: [190, 185, 195, 188] },
  { id: 22, name: 'Вода Bonaqua 1.5л',              brand: 'Bonaqua',          category: 'Напитки',           unit: '1.5л',  base: [280, 260, 290, 270] },
  { id: 23, name: 'Сок Rich Яблоко 1л',             brand: 'Rich',             category: 'Напитки',           unit: '1л',    base: [690, 720, 680, 700] },
  { id: 24, name: 'Чай Lipton 100 пакетиков',       brand: 'Lipton',           category: 'Напитки',           unit: '100шт', base: [1290,1250,1310,1270] },
  { id: 25, name: 'Порошок Tide Автомат 2кг',       brand: 'Tide',             category: 'Бытовая химия',     unit: '2кг',   base: [2990,3100,2890,3050] },
  { id: 26, name: 'Fairy Original 450мл',            brand: 'Fairy',            category: 'Бытовая химия',     unit: '450мл', base: [890, 850, 910, 880] },
  { id: 27, name: 'Шампунь Head & Shoulders 400мл', brand: 'Head & Shoulders', category: 'Бытовая химия',     unit: '400мл', base: [1490,1450,1520,1470] },
];

// Build products with current prices
export const products = productDefs.map((def) => {
  const prices = stores.map((store, si) => {
    const p = price(def.base[si], def.id * 10 + si);
    const hasDiscount = (def.id + si) % 4 === 0;
    const oldPrice = hasDiscount ? Math.round(p * 1.2 / 10) * 10 : null;
    return {
      storeId: store.id,
      storeName: store.name,
      deliveryAvailable: store.deliveryAvailable,
      price: p,
      oldPrice,
      discountPct: oldPrice ? Math.round(((oldPrice - p) / oldPrice) * 100) : null,
      inStock: (def.id + si) % 11 !== 0,
      url: `${store.url}/product/${def.id}`,
      scrapedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    };
  });

  return {
    id: def.id,
    name: def.name,
    brand: def.brand ?? null,
    category: def.category,
    unit: def.unit,
    imageUrl: null,
    prices,
    minPrice: Math.min(...prices.map((p) => p.price)),
    maxPrice: Math.max(...prices.map((p) => p.price)),
  };
});

// Generate price history for a product/store
export function getHistory(productId: number, days: number) {
  const def = productDefs.find((d) => d.id === productId);
  if (!def) return [];
  return stores.map((store, si) => ({
    storeId: store.id,
    storeName: store.name,
    data: Array.from({ length: days + 1 }, (_, i) => ({
      date: daysAgo(days - i),
      price: price(def.base[si], def.id * 10 + si + i * 0.5, i),
    })),
  }));
}

export const categories = [
  ...new Set(productDefs.map((p) => p.category)),
].map((name) => ({ name, count: productDefs.filter((p) => p.category === name).length }));

// Best deals: products with highest discounts
export const bestDeals = products
  .flatMap((p) => p.prices.map((pr) => ({ product: p, price: pr })))
  .filter((x) => x.price.discountPct && x.price.discountPct > 0 && x.price.inStock)
  .sort((a, b) => (b.price.discountPct ?? 0) - (a.price.discountPct ?? 0))
  .slice(0, 9)
  .map((x, i) => ({
    id: i + 1,
    product: { id: x.product.id, name: x.product.name, brand: x.product.brand, category: x.product.category, unit: x.product.unit, imageUrl: null },
    store: stores.find((s) => s.id === x.price.storeId)!,
    price: x.price.price,
    oldPrice: x.price.oldPrice,
    discountPct: x.price.discountPct,
    url: x.price.url,
    scrapedAt: x.price.scrapedAt,
  }));

export const trackedItems = [
  { id: 1, userId: 1, productId: 7,  storeId: 1,   targetPrice: 450, isActive: true, createdAt: daysAgo(10), product: products.find(p => p.id === 7)!,  store: stores[0], currentPrice: products.find(p => p.id === 7)!.prices[0].price, status: 'above' as const, availableAt: products.find(p => p.id === 7)!.prices },
  { id: 2, userId: 1, productId: 1,  storeId: null, targetPrice: 360, isActive: true, createdAt: daysAgo(8),  product: products.find(p => p.id === 1)!,  store: null,      currentPrice: products.find(p => p.id === 1)!.minPrice,         status: 'close' as const,  availableAt: products.find(p => p.id === 1)!.prices },
  { id: 3, userId: 1, productId: 13, storeId: null, targetPrice: 1500, isActive: true, createdAt: daysAgo(5), product: products.find(p => p.id === 13)!, store: null,      currentPrice: products.find(p => p.id === 13)!.minPrice,        status: 'below' as const,  availableAt: products.find(p => p.id === 13)!.prices },
  { id: 4, userId: 1, productId: 25, storeId: 2,   targetPrice: 2800, isActive: true, createdAt: daysAgo(3), product: products.find(p => p.id === 25)!, store: stores[1], currentPrice: products.find(p => p.id === 25)!.prices[1].price, status: 'above' as const,  availableAt: products.find(p => p.id === 25)!.prices },
  { id: 5, userId: 1, productId: 4,  storeId: null, targetPrice: 1800, isActive: true, createdAt: daysAgo(2), product: products.find(p => p.id === 4)!,  store: null,      currentPrice: products.find(p => p.id === 4)!.minPrice,         status: 'below' as const,  availableAt: products.find(p => p.id === 4)!.prices },
];

export const notifications = [
  { id: 1, userId: 1, trackedItemId: 3, type: 'TARGET_REACHED' as const, message: 'Курица охлажденная 1кг — цена достигла 1270 ₸ в Magnum!', price: 1270, storeId: 3, sentAt: new Date(Date.now() - 1.5*60*60*1000).toISOString(), readAt: null, store: stores[2], trackedItem: { product: { id: 13, name: 'Курица охлажденная 1кг', unit: '1кг' } } },
  { id: 2, userId: 1, trackedItemId: 5, type: 'TARGET_REACHED' as const, message: 'Масло сливочное Lurpak 200г — цена 1800 ₸ в Magnum. Цель достигнута!', price: 1800, storeId: 3, sentAt: new Date(Date.now() - 3*60*60*1000).toISOString(), readAt: null, store: stores[2], trackedItem: { product: { id: 4, name: 'Масло сливочное Lurpak 200г', unit: '200г' } } },
  { id: 3, userId: 1, trackedItemId: 2, type: 'DISCOUNT_ALERT' as const, message: 'Молоко Фудмастер 1л — скидка 20% в Kaspi Магазин!', price: 380, storeId: 1, sentAt: new Date(Date.now() - 8*60*60*1000).toISOString(), readAt: null, store: stores[0], trackedItem: { product: { id: 1, name: 'Молоко Фудмастер 1л', unit: '1л' } } },
  { id: 4, userId: 1, trackedItemId: 1, type: 'PRICE_DROP' as const, message: 'Гречка Агро-Альянс 1кг подешевела на 12% в Kaspi', price: 490, storeId: 1, sentAt: new Date(Date.now() - 24*60*60*1000).toISOString(), readAt: new Date().toISOString(), store: stores[0], trackedItem: { product: { id: 7, name: 'Гречка Агро-Альянс 1кг', unit: '1кг' } } },
  { id: 5, userId: 1, trackedItemId: 4, type: 'DISCOUNT_ALERT' as const, message: 'Порошок Tide Автомат 2кг — скидка 25% в Arbuz.kz!', price: 2990, storeId: 2, sentAt: new Date(Date.now() - 36*60*60*1000).toISOString(), readAt: new Date().toISOString(), store: stores[1], trackedItem: { product: { id: 25, name: 'Порошок Tide Автомат 2кг', unit: '2кг' } } },
];

export const settings = { id: 1, userId: 1, emailEnabled: true, pushEnabled: true, telegramEnabled: false, discountThreshold: 15, telegramChatId: null };

export const dashboardStats = {
  trackedCount: trackedItems.length,
  unreadCount: notifications.filter(n => !n.readAt).length,
  bestPricesToday: 3,
  monthlySavings: 4520,
};

export const adminStats = {
  productCount: products.length,
  storeCount: stores.length,
  priceRecordCount: products.length * stores.length * 91,
  userCount: 2,
  lastScrapedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
};

export const adminUsers = [
  { id: 1, email: 'demo@cenomitor.kz', name: 'Асель Нурланова', role: 'ADMIN',  createdAt: daysAgo(30), _count: { trackedItems: trackedItems.length } },
  { id: 2, email: 'aibek@example.kz',  name: 'Айбек Сериков',   role: 'MEMBER', createdAt: daysAgo(15), _count: { trackedItems: 3 } },
];
