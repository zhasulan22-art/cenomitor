import { ScrapedPrice } from './index';

// Production: replace with real Playwright scraper
// import { chromium } from 'playwright';
export async function scrapeKaspi(): Promise<ScrapedPrice[]> {
  console.log('[Kaspi] Используется mock-парсер. В production замените на Playwright.');

  // Simulates scraped data with slight random price variation
  const base: ScrapedPrice[] = [
    { productName: 'Молоко Фудмастер 1л', brand: 'Фудмастер', category: 'Молочные продукты', unit: '1л', price: 380, oldPrice: 420, inStock: true, url: 'https://kaspi.kz/shop/p/moloko-foodmaster' },
    { productName: 'Молоко Lactel 1л', brand: 'Lactel', category: 'Молочные продукты', unit: '1л', price: 490, inStock: true, url: 'https://kaspi.kz/shop/p/moloko-lactel' },
    { productName: 'Кефир Адал 1л', brand: 'Адал', category: 'Молочные продукты', unit: '1л', price: 340, oldPrice: 380, inStock: true },
    { productName: 'Творог Milkavita 200г', brand: 'Milkavita', category: 'Молочные продукты', unit: '200г', price: 290, inStock: true },
    { productName: 'Масло сливочное Lurpak 200г', brand: 'Lurpak', category: 'Молочные продукты', unit: '200г', price: 1850, oldPrice: 2100, inStock: true },
    { productName: 'Сыр Российский 500г', brand: 'Молочный союз', category: 'Молочные продукты', unit: '500г', price: 1490, inStock: true },
    { productName: 'Гречка Агро-Альянс 1кг', brand: 'Агро-Альянс', category: 'Крупы и бобовые', unit: '1кг', price: 490, oldPrice: 650, inStock: true },
    { productName: 'Рис Mistral Краснодарский 1кг', brand: 'Mistral', category: 'Крупы и бобовые', unit: '1кг', price: 580, inStock: true },
    { productName: 'Овсянка Геркулес 500г', brand: 'Геркулес', category: 'Крупы и бобовые', unit: '500г', price: 320, inStock: true },
    { productName: 'Курица охлажденная 1кг', brand: 'Алель', category: 'Мясо и птица', unit: '1кг', price: 1290, oldPrice: 1450, inStock: true },
    { productName: 'Фарш говяжий 500г', brand: 'Фермер', category: 'Мясо и птица', unit: '500г', price: 1490, inStock: true },
    { productName: 'Картофель 2кг', category: 'Овощи и фрукты', unit: '2кг', price: 490, oldPrice: 590, inStock: true },
    { productName: 'Морковь 1кг', category: 'Овощи и фрукты', unit: '1кг', price: 250, inStock: true },
    { productName: 'Яблоки Голден 1кг', category: 'Овощи и фрукты', unit: '1кг', price: 680, inStock: true },
    { productName: 'Томаты 1кг', category: 'Овощи и фрукты', unit: '1кг', price: 790, oldPrice: 950, inStock: true },
    { productName: 'Хлеб белый нарезной', brand: 'Мажарик', category: 'Хлеб и выпечка', unit: '400г', price: 220, inStock: true },
    { productName: 'Батон нарезной', brand: 'Мажарик', category: 'Хлеб и выпечка', unit: '350г', price: 190, inStock: true },
    { productName: 'Вода Bonaqua 1.5л', brand: 'Bonaqua', category: 'Напитки', unit: '1.5л', price: 280, oldPrice: 320, inStock: true },
    { productName: 'Сок Rich Яблоко 1л', brand: 'Rich', category: 'Напитки', unit: '1л', price: 690, inStock: true },
    { productName: 'Порошок Tide Автомат 2кг', brand: 'Tide', category: 'Бытовая химия', unit: '2кг', price: 2990, oldPrice: 3500, inStock: true },
    { productName: 'Fairy Original 450мл', brand: 'Fairy', category: 'Бытовая химия', unit: '450мл', price: 890, inStock: true },
    { productName: 'Сахар 1кг', category: 'Крупы и бобовые', unit: '1кг', price: 380, inStock: true },
    { productName: 'Масло подсолнечное 1л', brand: 'Золотая семечка', category: 'Крупы и бобовые', unit: '1л', price: 780, oldPrice: 890, inStock: true },
    { productName: 'Яйца C1 10шт', category: 'Молочные продукты', unit: '10шт', price: 690, inStock: true },
    { productName: 'Макароны Barilla 500г', brand: 'Barilla', category: 'Крупы и бобовые', unit: '500г', price: 590, inStock: true },
  ];

  // Add ±5% price jitter to simulate live data
  return base.map((item) => ({
    ...item,
    price: Math.round((item.price * (0.95 + Math.random() * 0.1)) / 10) * 10,
  }));
}
