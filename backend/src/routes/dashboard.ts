import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

export const dashboardRouter = Router();
dashboardRouter.use(authenticate);

dashboardRouter.get('/stats', async (req: AuthRequest, res) => {
  const [trackedCount, unreadCount] = await Promise.all([
    prisma.trackedItem.count({ where: { userId: req.userId!, isActive: true } }),
    prisma.notification.count({ where: { userId: req.userId!, readAt: null } }),
  ]);

  // Items that reached target price (notifications in last 30 days)
  const monthStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const savings = await prisma.notification.aggregate({
    where: {
      userId: req.userId!,
      type: { in: ['TARGET_REACHED', 'PRICE_DROP'] },
      sentAt: { gte: monthStart },
    },
    _count: { id: true },
  });

  res.json({
    trackedCount,
    unreadCount,
    bestPricesToday: savings._count.id,
    monthlySavings: savings._count.id * 450, // rough estimate
  });
});

dashboardRouter.get('/best-deals', async (_req, res) => {
  const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);

  const deals = await prisma.priceRecord.findMany({
    where: {
      scrapedAt: { gte: sixHoursAgo },
      discountPct: { gte: 10 },
      inStock: true,
    },
    orderBy: { discountPct: 'desc' },
    take: 12,
    include: {
      product: { select: { id: true, name: true, brand: true, unit: true, imageUrl: true, category: true } },
      store: { select: { id: true, name: true, deliveryAvailable: true } },
    },
  });

  const seen = new Set<number>();
  const unique = deals.filter((d) => {
    if (seen.has(d.productId)) return false;
    seen.add(d.productId);
    return true;
  });

  res.json(
    unique.map((d) => ({
      id: d.id,
      product: d.product,
      store: d.store,
      price: d.price,
      oldPrice: d.oldPrice,
      discountPct: d.discountPct,
      url: d.url,
      scrapedAt: d.scrapedAt,
    }))
  );
});
