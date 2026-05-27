import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import { runAllScrapers } from '../scrapers';

export const adminRouter = Router();
adminRouter.use(authenticate, requireAdmin);

adminRouter.get('/stores', async (_req, res) => {
  const stores = await prisma.store.findMany({
    include: { _count: { select: { priceRecords: true } } },
  });
  res.json(stores);
});

adminRouter.put('/stores/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { isActive } = req.body;
  const store = await prisma.store.update({ where: { id }, data: { isActive } });
  res.json(store);
});

adminRouter.post('/scrape', async (_req, res) => {
  res.json({ message: 'Запуск парсинга...' });
  // Run asynchronously
  runAllScrapers().catch(console.error);
});

adminRouter.get('/users', async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true, _count: { select: { trackedItems: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
});

adminRouter.get('/stats', async (_req, res) => {
  const [productCount, storeCount, priceRecordCount, userCount] = await Promise.all([
    prisma.product.count(),
    prisma.store.count(),
    prisma.priceRecord.count(),
    prisma.user.count(),
  ]);

  const latestScrape = await prisma.priceRecord.findFirst({ orderBy: { scrapedAt: 'desc' } });

  res.json({ productCount, storeCount, priceRecordCount, userCount, lastScrapedAt: latestScrape?.scrapedAt });
});
