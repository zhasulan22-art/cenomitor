import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

export const trackedRouter = Router();
trackedRouter.use(authenticate);

trackedRouter.get('/', async (req: AuthRequest, res) => {
  const items = await prisma.trackedItem.findMany({
    where: { userId: req.userId!, isActive: true },
    include: {
      product: true,
      store: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  // Attach current price for each item
  const enriched = await Promise.all(
    items.map(async (item) => {
      const latestPrices = await prisma.priceRecord.findMany({
        where: {
          productId: item.productId,
          ...(item.storeId ? { storeId: item.storeId } : {}),
          scrapedAt: { gte: new Date(Date.now() - 6 * 60 * 60 * 1000) },
          inStock: true,
        },
        orderBy: { price: 'asc' },
        distinct: ['storeId'],
        include: { store: { select: { id: true, name: true } } },
      });

      const minPrice = latestPrices.length ? latestPrices[0].price : null;
      const status =
        minPrice === null
          ? 'unknown'
          : minPrice <= item.targetPrice
          ? 'below'
          : minPrice <= item.targetPrice * 1.1
          ? 'close'
          : 'above';

      return { ...item, currentPrice: minPrice, status, availableAt: latestPrices };
    })
  );

  res.json(enriched);
});

trackedRouter.post('/', async (req: AuthRequest, res) => {
  const { productId, storeId, targetPrice } = req.body;
  if (!productId || !targetPrice) return res.status(400).json({ error: 'productId и targetPrice обязательны' });

  const count = await prisma.trackedItem.count({ where: { userId: req.userId!, isActive: true } });
  if (count >= 100) return res.status(400).json({ error: 'Превышен лимит 100 товаров' });

  const existing = await prisma.trackedItem.findFirst({
    where: { userId: req.userId!, productId, storeId: storeId || null, isActive: true },
  });
  if (existing) return res.status(409).json({ error: 'Товар уже отслеживается' });

  const item = await prisma.trackedItem.create({
    data: { userId: req.userId!, productId, storeId: storeId || null, targetPrice },
    include: { product: true, store: true },
  });

  return res.status(201).json(item);
});

trackedRouter.put('/:id', async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { targetPrice, storeId, isActive } = req.body;

  const item = await prisma.trackedItem.findFirst({ where: { id, userId: req.userId! } });
  if (!item) return res.status(404).json({ error: 'Запись не найдена' });

  const updated = await prisma.trackedItem.update({
    where: { id },
    data: {
      ...(targetPrice !== undefined ? { targetPrice } : {}),
      ...(storeId !== undefined ? { storeId: storeId || null } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    },
    include: { product: true, store: true },
  });

  return res.json(updated);
});

trackedRouter.delete('/:id', async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const item = await prisma.trackedItem.findFirst({ where: { id, userId: req.userId! } });
  if (!item) return res.status(404).json({ error: 'Запись не найдена' });

  await prisma.trackedItem.update({ where: { id }, data: { isActive: false } });
  return res.json({ ok: true });
});
