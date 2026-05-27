import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PriceHistory } from '../types';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

interface Props { history: PriceHistory[]; days: number; }

function fmtDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function PriceChart({ history }: Props) {
  if (!history.length) return (
    <div className="flex items-center justify-center h-48 text-gray-400 text-sm">Нет данных</div>
  );

  const dateSet = new Set<string>();
  history.forEach((s) => s.data.forEach((p) => dateSet.add(p.date)));
  const sortedDates = Array.from(dateSet).sort();

  const chartData = sortedDates.map((date) => {
    const point: Record<string, string | number> = { date: fmtDate(date) };
    history.forEach((s) => {
      const entry = s.data.find((p) => p.date === date);
      if (entry) point[s.storeName] = entry.price;
    });
    return point;
  });

  const step = Math.max(1, Math.floor(chartData.length / 10));
  const ticks = chartData.filter((_, i) => i % step === 0).map((d) => d.date as string);

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={chartData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" ticks={ticks} tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v} ₸`} width={72} />
        <Tooltip formatter={(v: number) => [`${v} ₸`]} />
        <Legend />
        {history.map((s, i) => (
          <Line key={s.storeId} type="monotone" dataKey={s.storeName}
            stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} connectNulls />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
