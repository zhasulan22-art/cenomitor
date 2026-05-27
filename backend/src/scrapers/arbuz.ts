import { ScrapedPrice } from './index';

export async function scrapeArbuz(): Promise<ScrapedPrice[]> {
  console.log('[Arbuz] Используется mock-парсер. В production замените на Playwright/API.');

  const base: ScrapedPrice[] = [
    { productName: 'Молоко Фудмастер 1л', brand: 'Фудмастер', category: 'Молочные продукты', unit: '1л', price: 395, inStock: true, url: 'https://arbuz.kz/ru/almaty/catalog/product/moloko-foodmaster' },
    { productName: 'Молоко Lactel 1л', brand: 'Lactel', category: 'Молочные продукты', unit: '1л', price: 470, oldPrice: 520, inStock: true },
    { productName: 'Кефир Адал 1л', brand: 'Адал', category: 'Молочные продукты', unit: '1л', price: 360, inStock: true },
    { productName: 'Творог Milkavita 200г', brand: 'Milkavita', category: 'Молочные продукты', unit: '200г', price: 310, inStock: true },
    { productName: 'Масло сливочное Lurpak 200г', brand: 'Lurpak', category: 'Молочные продукты', unit: '200г', price: 1990, inStock: false },
    { productName: 'Гречка Агро-Альянс 1кг', brand: 'Агро-Альянс', category: 'Крупы и бобовые', unit: '1кг', price: 510, inStock: true },
    { productName: 'Рис Mistral Краснодарский 1кг', brand: 'Mistral', category: 'Крупы и бобовые', unit: '1кг', price: 560, oldPrice: 620, inStock: true },
    { productName: 'Курица охлажденная 1кг', brand: 'Алель', category: 'Мясо и птица', unit: '1кг', price: 1350, inStock: true },
    { productName: 'Картофель 2кг', category: 'Овощи и фрукты', unit: '2кг', price: 450, inStock: true },
    { productName: 'Морковь 1кг', category: 'Овощи и фрукты', unit: '1кг', price: 230, inStock: true },
    { productName: 'Яблоки Голден 1кг', category: 'Овощи и фрукты', unit: '1кг', price: 650, inStock: true },
    { productName: 'Томаты 1кг', category: 'Овощи и фрукты', unit: '1кг', price: 820, inStock: true },
    { productName: 'Хлеб белый нарезной', brand: 'Мажарик', category: 'Хлеб и выпечка', unit: '400г', price: 210, inStock: true },
    { productName: 'Вода Bonaqua 1.5л', brand: 'Bonaqua', category: 'Напитки', unit: '1.5л', price: 260, inStock: true },
    { productName: 'Сок Rich Яблоко 1л', brand: 'Rich', category: 'Напитки', unit: '1л', price: 720, oldPrice: 790, inStock: true },
    { productName: 'Порошок Tide Автомат 2кг', brand: 'Tide', category: 'Бытовая химия', unit: '2кг', price: 3100, inStock: true },
    { productName: 'Fairy Original 450мл', brand: 'Fairy', category: 'Бытовая химия', unit: '450мл', price: 850, oldPrice: 990, inStock: true },
    { productName: 'Сахар 1кг', category: 'Крупы и бобовые', unit: '1кг', price: 370, inStock: true },
    { productName: 'Масло подсолнечное 1л', brand: 'Золотая семечка', category: 'Крупы и бобовые', unit: '1л', price: 760, inStock: true },
    { productName: 'Яйца C1 10шт', category: 'Молочные продукты', unit: '10шт', price: 710, oldPrice: 780, inStock: true },
  ];

  return base.map((item) => ({
    ...item,
    price: Math.round((item.price * (0.95 + Math.random() * 0.1)) / 10) * 10,
  }));
}
