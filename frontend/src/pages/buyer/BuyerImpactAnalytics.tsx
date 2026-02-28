import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetBuyerTransactions } from '../../hooks/useQueries';
import DarkBarChart from '../../components/charts/DarkBarChart';
import DarkLineChart from '../../components/charts/DarkLineChart';
import { Leaf, Zap, Trees } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function BuyerImpactAnalytics() {
  const { session } = useAuthContext();
  const { data: transactions = [], isLoading } = useGetBuyerTransactions(session?.userId ?? null);

  const monthlyData = useMemo(() => {
    const map: Record<string, { energy: number; co2: number }> = {};
    transactions.forEach(tx => {
      const ms = Number(tx.date) / 1_000_000;
      const d = new Date(ms);
      const key = `${MONTHS[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`;
      if (!map[key]) map[key] = { energy: 0, co2: 0 };
      map[key].energy += Number(tx.units);
      map[key].co2 += Number(tx.co2_saved);
    });

    if (Object.keys(map).length === 0) {
      // Show placeholder months
      return MONTHS.slice(0, 6).map(m => ({ name: m, energy: 0, co2: 0 }));
    }

    return Object.entries(map).map(([name, v]) => ({ name, ...v }));
  }, [transactions]);

  const totals = useMemo(() => {
    const totalCo2 = transactions.reduce((s, t) => s + Number(t.co2_saved), 0);
    const totalEnergy = transactions.reduce((s, t) => s + Number(t.units), 0);
    const treesEquivalent = Math.round(totalCo2 / 21);
    return { totalCo2, totalEnergy, treesEquivalent };
  }, [transactions]);

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Impact Analytics</h1>
        <p>Your environmental contribution over time</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="metric-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium" style={{ color: '#6a6a6a' }}>Total Energy Used</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#4a90e220', color: '#4a90e2' }}>
              <Zap size={16} />
            </div>
          </div>
          <div className="text-xl font-semibold" style={{ color: '#e8e8e8' }}>
            {totals.totalEnergy.toLocaleString()} kWh
          </div>
        </div>
        <div className="metric-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium" style={{ color: '#6a6a6a' }}>CO₂ Reduced</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#3faf7f20', color: '#3faf7f' }}>
              <Leaf size={16} />
            </div>
          </div>
          <div className="text-xl font-semibold" style={{ color: '#e8e8e8' }}>
            {totals.totalCo2.toLocaleString()} kg
          </div>
        </div>
        <div className="metric-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium" style={{ color: '#6a6a6a' }}>Trees Equivalent</span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#3faf7f20', color: '#3faf7f' }}>
              <Trees size={16} />
            </div>
          </div>
          <div className="text-xl font-semibold" style={{ color: '#3faf7f' }}>
            {totals.treesEquivalent.toLocaleString()} trees
          </div>
          <div className="text-xs mt-1" style={{ color: '#5a5a5a' }}>CO₂ / 21 kg per tree</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="section-title">Monthly Energy Usage</h2>
          {isLoading ? (
            <div className="h-64 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
          ) : (
            <DarkBarChart
              data={monthlyData}
              series={[{ key: 'energy', label: 'Energy (kWh)', color: '#4a90e2' }]}
              yAxisFormatter={(v) => `${v}kWh`}
            />
          )}
        </div>
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="section-title">Monthly CO₂ Reduction</h2>
          {isLoading ? (
            <div className="h-64 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
          ) : (
            <DarkLineChart
              data={monthlyData}
              series={[{ key: 'co2', label: 'CO₂ Saved (kg)', color: '#3faf7f' }]}
              yAxisFormatter={(v) => `${v}kg`}
            />
          )}
        </div>
      </div>
    </AppLayout>
  );
}
