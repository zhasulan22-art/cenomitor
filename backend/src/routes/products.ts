import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const productsRouter = Router();

// GET /api/products?q=&category=&storeId=&minPrice=&maxPrice=&sort=price_asc
productsRouter.get('/', async (req, res) => {
  const { q, category, storeId, minPrice, maxPrice, sort } = req.query as Record<string, string>;

  const products = await prisma.product.findMany({
    where: {
      ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
      ...(category ? { category } : {}),
    },
    include: {
      priceRecords: {
        where: {
          ...(storeId ? { storeId: parseInt(storeId) } : {}),
          ...(minPrice ? { price: { gte: parseFloat(minPrice) } } : {}),
          ...(maxPrice ? { price: { lte: parseFloat(maxPrice) } } : {}),
          scrapedAt: { gte: new Date(Date.now() - 6 * 60 * 60 * 1000) },
          inStock: true,
        },
        orderBy: { scrapedAt: 'desc' },
        distinct: ['storeId'],
        include: { store: { select: { id: true, name: true, deliveryAvailable: true } } },
      },
    },
  });

  const withPrices = products
    .filter((p) => p.priceRecords.length > 0)
    .map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      unit: p.unit,
      imageUrl: p.imageUrl,
      prices: p.priceRecords.map((r) => ({
        storeId: r.storeId,
        storeName: r.store.name,
        deliveryAvailable: r.store.deliveryAvailable,
        price: r.price,
        oldPrice: r.oldPrice,
        discountPct: r.discountPct,
        inStock: r.inStock,
        url: r.url,
        scrapedAt: r.scrapedAt,
      })),
      minPrice: Math.min(...p.priceRecords.map((r) => r.price)),
      maxPrice: Math.max(...p.priceRecords.map((r) => r.price)),
    }));

  if (sort === 'price_asc') withPrices.sort((a, b) => a.minPrice - b.minPrice);
  if (sort === 'price_desc') withPrices.sort((a, b) => b.minPrice - a.minPrice);
  if (sort === 'discount') {
    withPrices.sort((a, b) => {
      const maxA = Math.max(...a.prices.map((p) => p.discountPct ?? 0));
      const maxB = Math.max(...b.prices.map((p) => p.discountPct ?? 0));
      return maxB - maxA;
    });
  }

  res.json(withPrices);
});

// GET /api/products/categories
productsRouter.get('/categories', async (_req, res) => {
  const result = await prisma.product.groupBy({ by: ['category'], _count: { id: true } });
  res.json(result.map((r) => ({ name: r.category, count: r._count.id })));
});

// GET /api/products/:id
productsRouter.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      priceRecords: {
        orderBy: { scrapedAt: 'desc' },
        distinct: ['storeId'],
        where: { scrapedAt: { gte: new Date(Date.now() - 6 * 60 * 60 * 1000) } },
        include: { store: true },
      },
    },
  });
  if (!product) return res.status(404).json({ error: 'Товар не найден' });
  return res.json(product);
});

// GET /api/products/:id/history?days=30&storeId=
productsRouter.get('/:id/history', async (req, res) => {
  const id = parseInt(req.params.id);
  const days = parseInt(req.query.days as string) || 30;
  const storeId = req.query.storeId ? parseInt(req.query.storeId as string) : undefined;

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const records = await prisma.priceRecord.findMany({
    where: {
      productId: id,
      scrapedAt: { gte: since },
      ...(storeId ? { storeId } : {}),
    },
    orderBy: { scrapedAt: 'asc' },
    include: { store: { select: { id: true, name: true } } },
  });

  const byStore: Record<string, { storeId: number; storeName: string; data: { date: string; price: number }[] }> = {};
  for (const r of records) {
    const key = String(r.storeId);
    if (!byStore[key]) byStore[key] = { storeId: r.storeId, storeName: r.store.name, data: [] };
    byStore[key].data.push({ date: r.scrapedAt.toISOString(), price: r.price });
  }

  return res.json(Object.values(byStore));
});
