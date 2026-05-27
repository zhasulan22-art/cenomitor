import { prisma } from '../lib/prisma';
import { scrapeKaspi } from './kaspi';
import { scrapeArbuz } from './arbuz';

export interface ScrapedPrice {
  productName: string;
  brand?: string;
  category: string;
  unit?: string;
  price: number;
  oldPrice?: number;
  inStock: boolean;
  url?: string;
}

export async function runAllScrapers(): Promise<void> {
  const stores = await prisma.store.findMany({ where: { isActive: true } });

  for (const store of stores) {
    try {
      console.log(`[Scraper] Начинаю парсинг: ${store.name}`);
      let results: ScrapedPrice[] = [];

      if (store.name === 'Kaspi Магазин') results = await scrapeKaspi();
      else if (store.name === 'Arbuz.kz') results = await scrapeArbuz();
      else {
        console.log(`[Scraper] Парсер для ${store.name} ещё не реализован`);
        continue;
      }

      await savePrices(store.id, results);
      await prisma.store.update({ where: { id: store.id }, data: { lastScrapedAt: new Date() } });
      console.log(`[Scraper] ${store.name}: сохранено ${results.length} записей`);
    } catch (err) {
      console.error(`[Scraper] Ошибка ${store.name}:`, err);
    }
  }
}

async function savePrices(storeId: number, items: ScrapedPrice[]): Promise<void> {
  for (const item of items) {
    let product = await prisma.product.findFirst({
      where: { name: { equals: item.productName, mode: 'insensitive' } },
    });

    if (!product) {
      product = await prisma.product.create({
        data: {
          name: item.productName,
          brand: item.brand,
          category: item.category,
          unit: item.unit,
        },
      });
    }

    const discountPct =
      item.oldPrice && item.oldPrice > item.price
        ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)
        : undefined;

    await prisma.priceRecord.create({
      data: {
        productId: product.id,
        storeId,
        price: item.price,
        oldPrice: item.oldPrice,
        discountPct,
        inStock: item.inStock,
        url: item.url,
      },
    });
  }
}
