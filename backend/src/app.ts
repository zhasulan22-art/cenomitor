import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import { authRouter } from './routes/auth';
import { productsRouter } from './routes/products';
import { trackedRouter } from './routes/tracked';
import { notificationsRouter } from './routes/notifications';
import { storesRouter } from './routes/stores';
import { dashboardRouter } from './routes/dashboard';
import { adminRouter } from './routes/admin';
import { settingsRouter } from './routes/settings';
import { startScheduler } from './scheduler';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/tracked', trackedRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/stores', storesRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/admin', adminRouter);
app.use('/api/settings', settingsRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 ЦеноМонитор API запущен на порту ${PORT}`);
  startScheduler();
});
