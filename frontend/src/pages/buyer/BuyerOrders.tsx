import React from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetBuyerTransactions } from '../../hooks/useQueries';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Package } from 'lucide-react';

export default function BuyerOrders() {
  const { session } = useAuthContext();
  const { data: transactions = [], isLoading } = useGetBuyerTransactions(session?.userId ?? null);

  const sorted = [...transactions].sort((a, b) => Number(b.date) - Number(a.date));

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Orders</h1>
        <p>Your energy purchase history</p>
      </div>

      <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-10 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Package size={40} style={{ color: '#3a3a3a' }} />
            <p className="text-sm mt-3" style={{ color: '#5a5a5a' }}>No orders yet. Visit the Marketplace to buy energy.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Seller</th>
                  <th>Units Purchased</th>
                  <th>Total Cost</th>
                  <th>CO₂ Saved</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((tx, idx) => (
                  <tr key={tx.id.toString()}>
                    <td style={{ color: '#5a5a5a' }}>{idx + 1}</td>
                    <td style={{ color: '#e8e8e8' }}>Seller #{tx.seller_id.toString()}</td>
                    <td>{Number(tx.units).toLocaleString()} kWh</td>
                    <td>{formatCurrency(tx.amount)}</td>
                    <td style={{ color: '#3faf7f' }}>{Number(tx.co2_saved)} kg</td>
                    <td style={{ color: '#6a6a6a' }}>{formatDate(tx.date)}</td>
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
