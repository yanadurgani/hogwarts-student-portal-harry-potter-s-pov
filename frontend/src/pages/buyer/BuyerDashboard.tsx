import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetUser, useGetBuyerTransactions } from '../../hooks/useQueries';
import { formatCurrency } from '../../lib/utils';
import { Zap, Leaf, DollarSign, Star } from 'lucide-react';

export default function BuyerDashboard() {
  const { session } = useAuthContext();
  const { data: user, isLoading: userLoading } = useGetUser(session?.userId ?? null);
  const { data: transactions = [], isLoading: txLoading } = useGetBuyerTransactions(session?.userId ?? null);

  const metrics = useMemo(() => {
    const totalEnergy = transactions.reduce((sum, t) => sum + Number(t.units), 0);
    const totalCo2 = transactions.reduce((sum, t) => sum + Number(t.co2_saved), 0);
    const totalSpent = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const moneySaved = Math.round(totalEnergy * 2.5); // estimated savings vs grid price
    const greenScore = Math.min(100, Math.round(totalEnergy / 10 + totalCo2 / 5));
    return { totalEnergy, totalCo2, moneySaved, greenScore, totalSpent };
  }, [transactions]);

  const isLoading = userLoading || txLoading;

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Welcome back, {session?.name?.split(' ')[0]}</h1>
        <p>Your energy consumption overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="Total Energy Purchased"
          value={`${metrics.totalEnergy.toLocaleString()} kWh`}
          icon={<Zap size={18} />}
          color="#4a90e2"
          loading={isLoading}
        />
        <MetricCard
          title="CO₂ Reduced"
          value={`${metrics.totalCo2.toLocaleString()} kg`}
          icon={<Leaf size={18} />}
          color="#3faf7f"
          loading={isLoading}
        />
        <MetricCard
          title="Money Saved"
          value={formatCurrency(metrics.moneySaved)}
          icon={<DollarSign size={18} />}
          color="#e2924a"
          loading={isLoading}
        />
        <MetricCard
          title="Green Score"
          value={`${metrics.greenScore}/100`}
          icon={<Star size={18} />}
          color="#3faf7f"
          loading={isLoading}
        />
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        <h2 className="section-title">Recent Orders</h2>
        {transactions.length === 0 ? (
          <p className="text-sm py-6 text-center" style={{ color: '#5a5a5a' }}>
            No purchases yet. Visit the Marketplace to buy energy.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Units</th>
                  <th>Amount</th>
                  <th>CO₂ Saved</th>
                </tr>
              </thead>
              <tbody>
                {[...transactions].slice(0, 5).map(tx => (
                  <tr key={tx.id.toString()}>
                    <td>{Number(tx.units)} kWh</td>
                    <td>{formatCurrency(tx.amount)}</td>
                    <td style={{ color: '#3faf7f' }}>{Number(tx.co2_saved)} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function MetricCard({
  title, value, icon, color, loading,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  loading?: boolean;
}) {
  return (
    <div className="metric-card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium" style={{ color: '#6a6a6a' }}>{title}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20`, color }}>
          {icon}
        </div>
      </div>
      {loading ? (
        <div className="h-7 w-24 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
      ) : (
        <div className="text-xl font-semibold" style={{ color: '#e8e8e8' }}>{value}</div>
      )}
    </div>
  );
}
