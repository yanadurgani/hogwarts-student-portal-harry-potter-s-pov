import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetInvestorInvestments, useGetProjects } from '../../hooks/useQueries';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Status } from '../../backend';

function StatusBadge({ status }: { status: Status }) {
  const config = {
    [Status.active]: { label: 'Active', color: '#3faf7f', bg: '#3faf7f20' },
    [Status.completed]: { label: 'Completed', color: '#6a6a6a', bg: '#3a3a3a' },
    [Status.cancelled]: { label: 'Cancelled', color: '#e05555', bg: '#e0555520' },
  };
  const c = config[status];
  return (
    <span className="text-xs px-2 py-0.5 rounded-md font-medium" style={{ backgroundColor: c.bg, color: c.color }}>
      {c.label}
    </span>
  );
}

export default function InvestorTransactions() {
  const { session } = useAuthContext();
  const { data: investments = [], isLoading } = useGetInvestorInvestments(session?.userId ?? null);
  const { data: projects = [] } = useGetProjects();

  const rows = useMemo(() => {
    return [...investments]
      .sort((a, b) => Number(b.id) - Number(a.id))
      .map(inv => {
        const project = projects.find(p => p.id === inv.project_id);
        return {
          id: inv.id.toString(),
          amount: Number(inv.amount),
          projectName: project?.name ?? `Project #${inv.project_id}`,
          status: inv.status,
        };
      });
  }, [investments, projects]);

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Transactions</h1>
        <p>Your investment transaction history</p>
      </div>

      <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-10 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />)}
          </div>
        ) : rows.length === 0 ? (
          <p className="text-sm py-8 text-center" style={{ color: '#5a5a5a' }}>No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Project Name</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row.id}>
                    <td style={{ color: '#5a5a5a' }}>{idx + 1}</td>
                    <td className="font-medium" style={{ color: '#e8e8e8' }}>{row.projectName}</td>
                    <td>{formatCurrency(row.amount)}</td>
                    <td><StatusBadge status={row.status} /></td>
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
