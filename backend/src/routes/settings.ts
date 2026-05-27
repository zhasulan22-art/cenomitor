import { Router } from 'express';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
import { authenticate, AuthRequest } from '../middleware/auth';

export const settingsRouter = Router();
settingsRouter.use(authenticate);

settingsRouter.get('/', async (req: AuthRequest, res) => {
  const settings = await prisma.userSettings.findUnique({ where: { userId: req.userId! } });
  if (!settings) {
    const created = await prisma.userSettings.create({ data: { userId: req.userId! } });
    return res.json(created);
  }
  return res.json(settings);
});

settingsRouter.put('/', async (req: AuthRequest, res) => {
  const { emailEnabled, pushEnabled, telegramEnabled, discountThreshold, telegramChatId } = req.body;

  const settings = await prisma.userSettings.upsert({
    where: { userId: req.userId! },
    create: { userId: req.userId!, emailEnabled, pushEnabled, telegramEnabled, discountThreshold, telegramChatId },
    update: {
      ...(emailEnabled !== undefined ? { emailEnabled } : {}),
      ...(pushEnabled !== undefined ? { pushEnabled } : {}),
      ...(telegramEnabled !== undefined ? { telegramEnabled } : {}),
      ...(discountThreshold !== undefined ? { discountThreshold } : {}),
      ...(telegramChatId !== undefined ? { telegramChatId } : {}),
    },
  });

  return res.json(settings);
});

settingsRouter.put('/password', async (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Заполните все поля' });

  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!user) return res.status(404).json({ error: 'Пользователь не найден' });

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return res.status(400).json({ error: 'Неверный текущий пароль' });

  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: req.userId! }, data: { password: hashed } });
  return res.json({ ok: true });
});
