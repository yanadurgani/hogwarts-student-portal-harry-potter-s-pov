import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface PieDataPoint {
  name: string;
  value: number;
}

interface DarkPieChartProps {
  data: PieDataPoint[];
  height?: number;
  colors?: string[];
}

const DEFAULT_COLORS = ['#3faf7f', '#4a90e2', '#e2924a', '#9b59b6', '#e74c3c', '#f39c12'];

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { percent: number } }> }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-xl px-3 py-2 text-xs shadow-card"
        style={{ backgroundColor: '#1e1e1e', border: '1px solid #2e2e2e' }}
      >
        <p style={{ color: '#e8e8e8' }}>{payload[0].name}</p>
        <p style={{ color: '#9a9a9a' }}>
          Value: <span className="font-semibold" style={{ color: '#e8e8e8' }}>{payload[0].value.toLocaleString()}</span>
        </p>
        <p style={{ color: '#9a9a9a' }}>
          Share: <span className="font-semibold" style={{ color: '#3faf7f' }}>
            {(payload[0].payload.percent * 100).toFixed(1)}%
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export default function DarkPieChart({ data, height = 260, colors = DEFAULT_COLORS }: DarkPieChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center" style={{ height }}>
        <p className="text-sm" style={{ color: '#5a5a5a' }}>No data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: '11px', color: '#6a6a6a', paddingTop: '8px' }}
          formatter={(value) => <span style={{ color: '#9a9a9a' }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
