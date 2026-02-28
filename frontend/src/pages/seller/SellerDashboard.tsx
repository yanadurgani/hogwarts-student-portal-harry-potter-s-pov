import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetListingsBySeller } from '../../hooks/useQueries';
import { useGetSellerTransactions } from '../../hooks/useSellerTransactions';
import { formatCurrency } from '../../lib/utils';
import { Zap, TrendingUp, Package, BarChart2 } from 'lucide-react';
import { EnergyType } from '../../backend';

const energyTypeLabels: Record<EnergyType, string> = {
  [EnergyType.solar]: 'Solar',
  [EnergyType.wind]: 'Wind',
  [EnergyType.biogas]: 'Biogas',
};

export default function SellerDashboard() {
  const { session } = useAuthContext();
  const { data: listings = [], isLoading: listingsLoading } = useGetListingsBySeller(session?.userId ?? null);
  const { data: transactions = [], isLoading: txLoading } = useGetSellerTransactions(session?.userId ?? null);

  const metrics = useMemo(() => {
    const activeListings = listings.filter(l => l.availability);
    const energyAvailable = activeListings.reduce((sum, l) => sum + Number(l.quantity), 0);
    const energySold = transactions.reduce((sum, t) => sum + Number(t.units), 0);
    const revenueEarned = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    return { energyAvailable, energySold, revenueEarned, activeListingsCount: activeListings.length };
  }, [listings, transactions]);

  const isLoading = listingsLoading || txLoading;

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Welcome back, {session?.name?.split(' ')[0]}</h1>
        <p>Your energy sales overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="Energy Available"
          value={`${metrics.energyAvailable.toLocaleString()} kWh`}
          icon={<Zap size={18} />}
          color="#4a90e2"
          loading={isLoading}
        />
        <MetricCard
          title="Energy Sold"
          value={`${metrics.energySold.toLocaleString()} kWh`}
          icon={<TrendingUp size={18} />}
          color="#3faf7f"
          loading={isLoading}
        />
        <MetricCard
          title="Revenue Earned"
          value={formatCurrency(metrics.revenueEarned)}
          icon={<BarChart2 size={18} />}
          color="#e2924a"
          loading={isLoading}
        />
        <MetricCard
          title="Active Listings"
          value={metrics.activeListingsCount.toString()}
          icon={<Package size={18} />}
          color="#3faf7f"
          loading={isLoading}
        />
      </div>

      {/* Active Listings */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        <h2 className="section-title">Active Listings</h2>
        {listings.length === 0 ? (
          <p className="text-sm py-6 text-center" style={{ color: '#5a5a5a' }}>
            No listings yet. Add your first listing to start selling.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Energy Type</th>
                  <th>Quantity</th>
                  <th>Price / kWh</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {listings.slice(0, 5).map(listing => (
                  <tr key={listing.id.toString()}>
                    <td className="font-medium" style={{ color: '#e8e8e8' }}>
                      {energyTypeLabels[listing.energy_type]}
                    </td>
                    <td>{Number(listing.quantity).toLocaleString()} kWh</td>
                    <td>{formatCurrency(listing.price)}</td>
                    <td>
                      <span
                        className="text-xs px-2 py-0.5 rounded-md font-medium"
                        style={{
                          backgroundColor: listing.availability ? '#3faf7f20' : '#3a3a3a',
                          color: listing.availability ? '#3faf7f' : '#6a6a6a',
                        }}
                      >
                        {listing.availability ? 'Active' : 'Inactive'}
                      </span>
                    </td>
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
