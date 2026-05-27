import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

export const notificationsRouter = Router();
notificationsRouter.use(authenticate);

notificationsRouter.get('/', async (req: AuthRequest, res) => {
  const limit = parseInt(req.query.limit as string) || 50;
  const notifications = await prisma.notification.findMany({
    where: { userId: req.userId! },
    include: {
      store: { select: { id: true, name: true } },
      trackedItem: { include: { product: { select: { id: true, name: true, unit: true } } } },
    },
    orderBy: { sentAt: 'desc' },
    take: limit,
  });
  res.json(notifications);
});

notificationsRouter.put('/:id/read', async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const notif = await prisma.notification.findFirst({ where: { id, userId: req.userId! } });
  if (!notif) return res.status(404).json({ error: 'Уведомление не найдено' });

  const updated = await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  return res.json(updated);
});

notificationsRouter.put('/read-all', async (req: AuthRequest, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.userId!, readAt: null },
    data: { readAt: new Date() },
  });
  return res.json({ ok: true });
});

notificationsRouter.get('/unread-count', async (req: AuthRequest, res) => {
  const count = await prisma.notification.count({
    where: { userId: req.userId!, readAt: null },
  });
  res.json({ count });
});
