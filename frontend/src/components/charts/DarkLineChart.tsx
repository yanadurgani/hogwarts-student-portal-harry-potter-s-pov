import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';

interface DataPoint {
  name: string;
  [key: string]: string | number;
}

interface SeriesConfig {
  key: string;
  label: string;
  color: string;
}

interface DarkLineChartProps {
  data: DataPoint[];
  series: SeriesConfig[];
  height?: number;
  yAxisFormatter?: (value: number) => string;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-xl px-3 py-2 text-xs shadow-card"
        style={{ backgroundColor: '#1e1e1e', border: '1px solid #2e2e2e' }}
      >
        <p className="mb-1 font-medium" style={{ color: '#9a9a9a' }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: <span className="font-semibold">{p.value.toLocaleString()}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DarkLineChart({ data, series, height = 260, yAxisFormatter }: DarkLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: '#6a6a6a', fontSize: 11 }}
          axisLine={{ stroke: '#2a2a2a' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#6a6a6a', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={yAxisFormatter}
          width={50}
        />
        <Tooltip content={<CustomTooltip />} />
        {series.length > 1 && (
          <Legend
            wrapperStyle={{ fontSize: '11px', color: '#6a6a6a', paddingTop: '8px' }}
          />
        )}
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: s.color }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
