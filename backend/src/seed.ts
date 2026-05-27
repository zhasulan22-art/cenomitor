import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function randomPrice(base: number, variance = 0.15): number {
  const factor = 1 + (Math.random() * 2 - 1) * variance;
  return Math.round((base * factor) / 10) * 10;
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(Math.floor(Math.random() * 4) * 6, 0, 0, 0);
  return d;
}

async function main() {
  console.log('🌱 Начинаю сидирование базы данных...');

  await prisma.notification.deleteMany();
  await prisma.trackedItem.deleteMany();
  await prisma.priceRecord.deleteMany();
  await prisma.product.deleteMany();
  await prisma.store.deleteMany();
  await prisma.userSettings.deleteMany();
  await prisma.user.deleteMany();

  // Users
  const adminPass = await bcrypt.hash('admin123', 10);
  const userPass = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.create({
    data: { email: 'admin@cenomitor.kz', password: adminPass, name: 'Администратор', role: 'ADMIN' },
  });
  const user1 = await prisma.user.create({
    data: { email: 'asel@example.kz', password: userPass, name: 'Асель Нурланова' },
  });

  await prisma.userSettings.createMany({
    data: [{ userId: admin.id }, { userId: user1.id, discountThreshold: 10 }],
  });

  // Stores
  const [kaspi, arbuz, magnum, small] = await Promise.all([
    prisma.store.create({ data: { name: 'Kaspi Магазин', url: 'https://kaspi.kz', city: 'Алматы', deliveryAvailable: true } }),
    prisma.store.create({ data: { name: 'Arbuz.kz', url: 'https://arbuz.kz', city: 'Алматы', deliveryAvailable: true } }),
    prisma.store.create({ data: { name: 'Magnum', url: 'https://magnum.kz', city: 'Алматы', deliveryAvailable: true } }),
    prisma.store.create({ data: { name: 'Small', url: 'https://small.kz', city: 'Алматы', deliveryAvailable: false } }),
  ]);

  const storeIds = [kaspi.id, arbuz.id, magnum.id, small.id];

  // Products
  type ProductDef = { name: string; brand?: string; category: string; unit: string; basePrices: number[] };
  const productDefs: ProductDef[] = [
    { name: 'Молоко Фудмастер 1л', brand: 'Фудмастер', category: 'Молочные продукты', unit: '1л', basePrices: [380, 395, 410, 370] },
    { name: 'Молоко Lactel 1л', brand: 'Lactel', category: 'Молочные продукты', unit: '1л', basePrices: [490, 470, 510, 480] },
    { name: 'Кефир Адал 1л', brand: 'Адал', category: 'Молочные продукты', unit: '1л', basePrices: [340, 360, 330, 350] },
    { name: 'Творог Milkavita 200г', brand: 'Milkavita', category: 'Молочные продукты', unit: '200г', basePrices: [290, 310, 280, 300] },
    { name: 'Масло сливочное Lurpak 200г', brand: 'Lurpak', category: 'Молочные продукты', unit: '200г', basePrices: [1850, 1990, 1800, 1950] },
    { name: 'Сыр Российский 500г', brand: 'Молочный союз', category: 'Молочные продукты', unit: '500г', basePrices: [1490, 1550, 1420, 1480] },
    { name: 'Яйца C1 10шт', category: 'Молочные продукты', unit: '10шт', basePrices: [690, 710, 680, 700] },
    { name: 'Гречка Агро-Альянс 1кг', brand: 'Агро-Альянс', category: 'Крупы и бобовые', unit: '1кг', basePrices: [490, 510, 480, 500] },
    { name: 'Рис Mistral Краснодарский 1кг', brand: 'Mistral', category: 'Крупы и бобовые', unit: '1кг', basePrices: [580, 560, 590, 570] },
    { name: 'Овсянка Геркулес 500г', brand: 'Геркулес', category: 'Крупы и бобовые', unit: '500г', basePrices: [320, 310, 330, 315] },
    { name: 'Сахар 1кг', category: 'Крупы и бобовые', unit: '1кг', basePrices: [380, 370, 390, 375] },
    { name: 'Масло подсолнечное 1л', brand: 'Золотая семечка', category: 'Крупы и бобовые', unit: '1л', basePrices: [780, 760, 790, 770] },
    { name: 'Макароны Barilla 500г', brand: 'Barilla', category: 'Крупы и бобовые', unit: '500г', basePrices: [590, 610, 580, 600] },
    { name: 'Горох Мистраль 900г', brand: 'Мистраль', category: 'Крупы и бобовые', unit: '900г', basePrices: [480, 460, 490, 470] },
    { name: 'Курица охлажденная 1кг', brand: 'Алель', category: 'Мясо и птица', unit: '1кг', basePrices: [1290, 1350, 1270, 1320] },
    { name: 'Фарш говяжий 500г', brand: 'Фермер', category: 'Мясо и птица', unit: '500г', basePrices: [1490, 1520, 1450, 1480] },
    { name: 'Колбаса Докторская 400г', brand: 'Мясной дом', category: 'Мясо и птица', unit: '400г', basePrices: [890, 910, 870, 895] },
    { name: 'Картофель 2кг', category: 'Овощи и фрукты', unit: '2кг', basePrices: [490, 450, 510, 470] },
    { name: 'Морковь 1кг', category: 'Овощи и фрукты', unit: '1кг', basePrices: [250, 230, 260, 240] },
    { name: 'Яблоки Голден 1кг', category: 'Овощи и фрукты', unit: '1кг', basePrices: [680, 650, 700, 660] },
    { name: 'Томаты 1кг', category: 'Овощи и фрукты', unit: '1кг', basePrices: [790, 820, 770, 800] },
    { name: 'Лук 1кг', category: 'Овощи и фрукты', unit: '1кг', basePrices: [180, 170, 190, 175] },
    { name: 'Хлеб белый нарезной', brand: 'Мажарик', category: 'Хлеб и выпечка', unit: '400г', basePrices: [220, 210, 230, 215] },
    { name: 'Батон нарезной', brand: 'Мажарик', category: 'Хлеб и выпечка', unit: '350г', basePrices: [190, 185, 195, 188] },
    { name: 'Вода Bonaqua 1.5л', brand: 'Bonaqua', category: 'Напитки', unit: '1.5л', basePrices: [280, 260, 290, 270] },
    { name: 'Сок Rich Яблоко 1л', brand: 'Rich', category: 'Напитки', unit: '1л', basePrices: [690, 720, 680, 700] },
    { name: 'Чай Lipton 100 пакетиков', brand: 'Lipton', category: 'Напитки', unit: '100шт', basePrices: [1290, 1250, 1310, 1270] },
    { name: 'Порошок Tide Автомат 2кг', brand: 'Tide', category: 'Бытовая химия', unit: '2кг', basePrices: [2990, 3100, 2890, 3050] },
    { name: 'Fairy Original 450мл', brand: 'Fairy', category: 'Бытовая химия', unit: '450мл', basePrices: [890, 850, 910, 880] },
    { name: 'Шампунь Head & Shoulders 400мл', brand: 'Head & Shoulders', category: 'Бытовая химия', unit: '400мл', basePrices: [1490, 1450, 1520, 1470] },
  ];

  for (const def of productDefs) {
    const product = await prisma.product.create({
      data: { name: def.name, brand: def.brand, category: def.category, unit: def.unit },
    });

    // Generate 90 days of price history for each store
    for (let storeIdx = 0; storeIdx < storeIds.length; storeIdx++) {
      const storeId = storeIds[storeIdx];
      const basePrice = def.basePrices[storeIdx];
      let price = basePrice;

      for (let day = 90; day >= 0; day--) {
        const change = (Math.random() - 0.47) * basePrice * 0.04;
        price = Math.max(basePrice * 0.7, Math.min(basePrice * 1.4, price + change));
        price = Math.round(price / 10) * 10;

        const hasDiscount = Math.random() < 0.15;
        const oldPrice = hasDiscount ? Math.round((price * (1.15 + Math.random() * 0.2)) / 10) * 10 : undefined;
        const discountPct = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : undefined;

        await prisma.priceRecord.create({
          data: {
            productId: product.id,
            storeId,
            price,
            oldPrice,
            discountPct,
            inStock: Math.random() > 0.05,
            scrapedAt: daysAgo(day),
            url: `${storeIdx === 0 ? 'https://kaspi.kz' : storeIdx === 1 ? 'https://arbuz.kz' : storeIdx === 2 ? 'https://magnum.kz' : 'https://small.kz'}/product/${product.id}`,
          },
        });
      }
    }

    // Create recent price records (within last 6 hours) for current prices
    for (let storeIdx = 0; storeIdx < storeIds.length; storeIdx++) {
      const storeId = storeIds[storeIdx];
      const price = randomPrice(def.basePrices[storeIdx], 0.05);
      const hasDiscount = Math.random() < 0.25;
      const oldPrice = hasDiscount ? Math.round((price * (1.15 + Math.random() * 0.25)) / 10) * 10 : undefined;
      const discountPct = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : undefined;

      await prisma.priceRecord.create({
        data: {
          productId: product.id,
          storeId,
          price,
          oldPrice,
          discountPct,
          inStock: Math.random() > 0.05,
          scrapedAt: new Date(Date.now() - Math.random() * 3 * 60 * 60 * 1000),
        },
      });
    }
  }

  // Add some tracked items for user1
  const products = await prisma.product.findMany({ take: 8 });
  for (const [i, product] of products.entries()) {
    const latestPrice = await prisma.priceRecord.findFirst({
      where: { productId: product.id },
      orderBy: { price: 'asc' },
    });
    if (latestPrice) {
      await prisma.trackedItem.create({
        data: {
          userId: user1.id,
          productId: product.id,
          targetPrice: Math.round((latestPrice.price * (0.85 + Math.random() * 0.3)) / 10) * 10,
          storeId: i % 2 === 0 ? kaspi.id : null,
        },
      });
    }
  }

  // Add some sample notifications
  const tracked = await prisma.trackedItem.findFirst({ where: { userId: user1.id }, include: { product: true } });
  if (tracked) {
    await prisma.notification.createMany({
      data: [
        { userId: user1.id, trackedItemId: tracked.id, type: 'TARGET_REACHED', message: `${tracked.product.name} — цена достигла 450 ₸ в Kaspi!`, price: 450, storeId: kaspi.id, sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000) },
        { userId: user1.id, trackedItemId: tracked.id, type: 'PRICE_DROP', message: `${tracked.product.name} подешевел на 15% в Arbuz.kz`, price: 380, storeId: arbuz.id, sentAt: new Date(Date.now() - 8 * 60 * 60 * 1000) },
        { userId: user1.id, trackedItemId: tracked.id, type: 'DISCOUNT_ALERT', message: 'Скидка 20% на Порошок Tide в Magnum!', price: 2390, storeId: magnum.id, sentAt: new Date(Date.now() - 24 * 60 * 60 * 1000), readAt: new Date() },
      ],
    });
  }

  await prisma.store.updateMany({ data: { lastScrapedAt: new Date(Date.now() - 2 * 60 * 60 * 1000) } });

  console.log('✅ Сидирование завершено!');
  console.log('👤 Аккаунты:');
  console.log('   admin@cenomitor.kz / admin123 (Администратор)');
  console.log('   asel@example.kz / user123 (Пользователь)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
