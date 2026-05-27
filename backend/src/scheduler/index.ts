import cron from 'node-cron';
import { runAllScrapers } from '../scrapers';
import { checkTrackedItemsAndNotify } from '../lib/notifications';

export function startScheduler(): void {
  // Scrape every 6 hours: 00:00, 06:00, 12:00, 18:00
  cron.schedule('0 0,6,12,18 * * *', async () => {
    console.log('[Scheduler] Запуск парсинга цен...');
    await runAllScrapers();
    console.log('[Scheduler] Проверка отслеживаемых товаров...');
    await checkTrackedItemsAndNotify();
  });

  console.log('[Scheduler] Планировщик запущен (парсинг каждые 6 часов)');
}
