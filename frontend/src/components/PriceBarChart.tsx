import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts';

interface Props { prices: { storeName: string; price: number; inStock: boolean }[] }

export default function PriceBarChart({ prices }: Props) {
  const sorted = [...prices].sort((a, b) => a.price - b.price);
  const min = sorted[0]?.price;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={sorted} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="storeName" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `${v} ₸`} width={72} />
        <Tooltip formatter={(v: number) => [`${v} ₸`, 'Цена']} />
        <Bar dataKey="price" radius={[6, 6, 0, 0]}>
          {sorted.map((entry, i) => (
            <Cell key={i} fill={entry.price === min ? '#10b981' : '#6366f1'} opacity={entry.inStock ? 1 : 0.4} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
