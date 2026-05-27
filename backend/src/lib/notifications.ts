import nodemailer from 'nodemailer';
import { prisma } from './prisma';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmailNotification(
  to: string,
  subject: string,
  html: string
): Promise<void> {
  if (!process.env.SMTP_USER) {
    console.log(`[Email] Mock отправка на ${to}: ${subject}`);
    return;
  }
  await transporter.sendMail({ from: process.env.SMTP_FROM, to, subject, html });
}

export async function checkTrackedItemsAndNotify(): Promise<void> {
  const trackedItems = await prisma.trackedItem.findMany({
    where: { isActive: true },
    include: {
      user: { include: { settings: true } },
      product: true,
      store: true,
    },
  });

  for (const item of trackedItems) {
    const latestPrices = await prisma.priceRecord.findMany({
      where: {
        productId: item.productId,
        ...(item.storeId ? { storeId: item.storeId } : {}),
        scrapedAt: { gte: new Date(Date.now() - 6.5 * 60 * 60 * 1000) },
        inStock: true,
      },
      orderBy: { price: 'asc' },
      take: 1,
      include: { store: true },
    });

    if (!latestPrices.length) continue;

    const best = latestPrices[0];

    if (best.price <= item.targetPrice) {
      const alreadyNotified = await prisma.notification.findFirst({
        where: {
          userId: item.userId,
          trackedItemId: item.id,
          type: 'TARGET_REACHED',
          sentAt: { gte: new Date(Date.now() - 12 * 60 * 60 * 1000) },
        },
      });

      if (!alreadyNotified) {
        await prisma.notification.create({
          data: {
            userId: item.userId,
            trackedItemId: item.id,
            type: 'TARGET_REACHED',
            message: `${item.product.name} — цена достигла ${best.price} ₸ в ${best.store.name}!`,
            price: best.price,
            storeId: best.storeId,
          },
        });

        if (item.user.settings?.emailEnabled) {
          await sendEmailNotification(
            item.user.email,
            `ЦеноМонитор: ${item.product.name} подешевел!`,
            `<h2>Цель достигнута!</h2>
             <p><b>${item.product.name}</b> — <b>${best.price} ₸</b> в ${best.store.name}</p>
             <p>Ваша целевая цена: ${item.targetPrice} ₸</p>`
          );
        }
      }
    }

    // High discount alert
    if (best.discountPct && best.discountPct >= (item.user.settings?.discountThreshold ?? 15)) {
      const alreadyNotified = await prisma.notification.findFirst({
        where: {
          userId: item.userId,
          trackedItemId: item.id,
          type: 'DISCOUNT_ALERT',
          sentAt: { gte: new Date(Date.now() - 12 * 60 * 60 * 1000) },
        },
      });

      if (!alreadyNotified) {
        await prisma.notification.create({
          data: {
            userId: item.userId,
            trackedItemId: item.id,
            type: 'DISCOUNT_ALERT',
            message: `${item.product.name} — скидка ${best.discountPct}% в ${best.store.name}! Цена: ${best.price} ₸`,
            price: best.price,
            storeId: best.storeId,
          },
        });
      }
    }
  }
}
