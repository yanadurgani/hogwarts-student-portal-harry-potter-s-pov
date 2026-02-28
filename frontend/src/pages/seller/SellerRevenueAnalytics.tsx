import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetSellerTransactions } from '../../hooks/useSellerTransactions';
import DarkLineChart from '../../components/charts/DarkLineChart';
import DarkBarChart from '../../components/charts/DarkBarChart';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function SellerRevenueAnalytics() {
  const { session } = useAuthContext();
  const { data: transactions = [], isLoading } = useGetSellerTransactions(session?.userId ?? null);

  const monthlyData = useMemo(() => {
    const map: Record<string, { revenue: number; units: number; count: number }> = {};
    transactions.forEach(tx => {
      const ms = Number(tx.date) / 1_000_000;
      const d = new Date(ms);
      const key = `${MONTHS[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`;
      if (!map[key]) map[key] = { revenue: 0, units: 0, count: 0 };
      map[key].revenue += Number(tx.amount);
      map[key].units += Number(tx.units);
      map[key].count += 1;
    });

    if (Object.keys(map).length === 0) {
      return MONTHS.slice(0, 6).map(m => ({ name: m, revenue: 0, units: 0, avgPrice: 0 }));
    }

    return Object.entries(map).map(([name, v]) => ({
      name,
      revenue: v.revenue,
      units: v.units,
      avgPrice: v.count > 0 ? Math.round(v.revenue / v.units) : 0,
    }));
  }, [transactions]);

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Revenue Analytics</h1>
        <p>Detailed breakdown of your sales performance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="section-title">Monthly Revenue</h2>
          {isLoading ? (
            <div className="h-64 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
          ) : (
            <DarkBarChart
              data={monthlyData}
              series={[{ key: 'revenue', label: 'Revenue (₹)', color: '#3faf7f' }]}
              yAxisFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
          )}
        </div>

        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="section-title">Units Sold per Month</h2>
          {isLoading ? (
            <div className="h-64 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
          ) : (
            <DarkBarChart
              data={monthlyData}
              series={[{ key: 'units', label: 'Units (kWh)', color: '#4a90e2' }]}
              yAxisFormatter={(v) => `${v}kWh`}
            />
          )}
        </div>
      </div>

      <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        <h2 className="section-title">Average Price Trend (₹/kWh)</h2>
        {isLoading ? (
          <div className="h-64 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
        ) : (
          <DarkLineChart
            data={monthlyData}
            series={[{ key: 'avgPrice', label: 'Avg Price (₹/kWh)', color: '#e2924a' }]}
            yAxisFormatter={(v) => `₹${v}`}
          />
        )}
      </div>
    </AppLayout>
  );
}
