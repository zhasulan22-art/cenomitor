import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const storesRouter = Router();

storesRouter.get('/', async (_req, res) => {
  const stores = await prisma.store.findMany({ where: { isActive: true } });
  res.json(stores);
});

storesRouter.get('/:id', async (req, res) => {
  const store = await prisma.store.findUnique({ where: { id: parseInt(req.params.id) } });
  if (!store) return res.status(404).json({ error: 'Магазин не найден' });
  return res.json(store);
});
