import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetSellerTransactions } from '../../hooks/useSellerTransactions';
import { useGetListingsBySeller } from '../../hooks/useQueries';
import { formatCurrency } from '../../lib/utils';
import { Zap, TrendingUp, BarChart2 } from 'lucide-react';

export default function SellerForecast() {
  const { session } = useAuthContext();
  const { data: transactions = [], isLoading: txLoading } = useGetSellerTransactions(session?.userId ?? null);
  const { data: listings = [], isLoading: listingsLoading } = useGetListingsBySeller(session?.userId ?? null);

  const forecast = useMemo(() => {
    const activeListings = listings.filter(l => l.availability);
    const totalAvailableKwh = activeListings.reduce((sum, l) => sum + Number(l.quantity), 0);
    const avgPrice = activeListings.length > 0
      ? activeListings.reduce((sum, l) => sum + Number(l.price), 0) / activeListings.length
      : 0;

    // Calculate average monthly sales rate from historical data
    const totalRevenue = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const totalUnits = transactions.reduce((sum, t) => sum + Number(t.units), 0);
    const monthsActive = transactions.length > 0 ? Math.max(1, Math.ceil(transactions.length / 3)) : 1;
    const avgMonthlyRevenue = totalRevenue / monthsActive;
    const avgMonthlyUnits = totalUnits / monthsActive;

    // Forecast: blend historical rate with current inventory
    const inventoryBasedRevenue = Math.min(totalAvailableKwh, avgMonthlyUnits || totalAvailableKwh * 0.3) * avgPrice;
    const forecastRevenue = transactions.length > 0
      ? (avgMonthlyRevenue * 0.6 + inventoryBasedRevenue * 0.4)
      : inventoryBasedRevenue;

    const forecastUnits = avgPrice > 0 ? Math.round(forecastRevenue / avgPrice) : 0;
    const confidence = transactions.length >= 5 ? 'High' : transactions.length >= 2 ? 'Medium' : 'Low';

    return {
      forecastRevenue: Math.round(forecastRevenue),
      forecastUnits,
      avgPrice: Math.round(avgPrice),
      activeListings: activeListings.length,
      totalAvailableKwh,
      confidence,
    };
  }, [transactions, listings]);

  const isLoading = txLoading || listingsLoading;

  const confidenceColor = {
    High: '#3faf7f',
    Medium: '#e2924a',
    Low: '#6a6a6a',
  }[forecast.confidence];

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Revenue Forecast</h1>
        <p>AI-estimated revenue projection for next month</p>
      </div>

      {/* Main forecast card */}
      <div
        className="rounded-2xl p-6 mb-6"
        style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: '#3faf7f20' }}
          >
            <TrendingUp size={24} style={{ color: '#3faf7f' }} />
          </div>
          <div>
            <div className="text-xs" style={{ color: '#6a6a6a' }}>Projected Next Month Revenue</div>
            {isLoading ? (
              <div className="h-9 w-40 rounded-lg animate-pulse mt-1" style={{ backgroundColor: '#3a3a3a' }} />
            ) : (
              <div className="text-3xl font-bold mt-0.5" style={{ color: '#e8e8e8' }}>
                {formatCurrency(forecast.forecastRevenue)}
              </div>
            )}
          </div>
          <div className="ml-auto">
            <span
              className="text-xs px-3 py-1.5 rounded-xl font-medium"
              style={{ backgroundColor: `${confidenceColor}20`, color: confidenceColor }}
            >
              {forecast.confidence} Confidence
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Forecast Units', value: `${forecast.forecastUnits.toLocaleString()} kWh`, icon: <Zap size={16} />, color: '#4a90e2' },
            { label: 'Avg Price', value: formatCurrency(forecast.avgPrice) + '/kWh', icon: <BarChart2 size={16} />, color: '#e2924a' },
            { label: 'Active Listings', value: forecast.activeListings.toString(), icon: <TrendingUp size={16} />, color: '#3faf7f' },
            { label: 'Available Stock', value: `${forecast.totalAvailableKwh.toLocaleString()} kWh`, icon: <Zap size={16} />, color: '#4a90e2' },
          ].map(item => (
            <div key={item.label} className="p-3 rounded-xl" style={{ backgroundColor: '#252525' }}>
              <div className="flex items-center gap-1.5 mb-2">
                <span style={{ color: item.color }}>{item.icon}</span>
                <span className="text-xs" style={{ color: '#6a6a6a' }}>{item.label}</span>
              </div>
              {isLoading ? (
                <div className="h-5 w-16 rounded animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
              ) : (
                <div className="text-sm font-semibold" style={{ color: '#e8e8e8' }}>{item.value}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Methodology */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        <h2 className="section-title">Forecast Methodology</h2>
        <div className="space-y-3">
          {[
            { title: 'Historical Sales Rate', desc: 'Analyzes your past transaction volume and revenue trends to establish a baseline.' },
            { title: 'Current Inventory', desc: 'Considers your active listings and available kWh to estimate maximum possible sales.' },
            { title: 'Blended Projection', desc: 'Combines historical rate (60%) with inventory-based estimate (40%) for a balanced forecast.' },
            { title: 'Confidence Level', desc: `Based on ${transactions.length} historical transactions. More data improves accuracy.` },
          ].map(item => (
            <div key={item.title} className="flex gap-3 p-3 rounded-xl" style={{ backgroundColor: '#252525' }}>
              <div
                className="w-1.5 rounded-full flex-shrink-0 mt-1"
                style={{ backgroundColor: '#3faf7f', minHeight: '16px' }}
              />
              <div>
                <div className="text-sm font-medium" style={{ color: '#e8e8e8' }}>{item.title}</div>
                <div className="text-xs mt-0.5" style={{ color: '#6a6a6a' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
