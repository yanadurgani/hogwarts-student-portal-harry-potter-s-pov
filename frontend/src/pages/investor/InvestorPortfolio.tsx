import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetInvestorInvestments, useGetProjects } from '../../hooks/useQueries';
import { formatCurrency } from '../../lib/utils';
import DarkPieChart from '../../components/charts/DarkPieChart';
import DarkLineChart from '../../components/charts/DarkLineChart';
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

export default function InvestorPortfolio() {
  const { session } = useAuthContext();
  const { data: investments = [], isLoading } = useGetInvestorInvestments(session?.userId ?? null);
  const { data: projects = [] } = useGetProjects();

  const tableData = useMemo(() => {
    return investments.map(inv => {
      const project = projects.find(p => p.id === inv.project_id);
      const roi = project ? Number(project.roi) : 0;
      const currentValue = Number(inv.expected_returns);
      return {
        id: inv.id.toString(),
        projectName: project?.name ?? `Project #${inv.project_id}`,
        amountInvested: Number(inv.amount),
        currentValue,
        roi,
        duration: project ? Number(project.duration) : 0,
        status: inv.status,
      };
    });
  }, [investments, projects]);

  const allocationData = useMemo(() => {
    const typeMap: Record<string, number> = {};
    investments.forEach(inv => {
      const project = projects.find(p => p.id === inv.project_id);
      if (!project) return;
      let type = 'Other';
      if ('solar' in project.type) type = 'Solar';
      else if ('wind' in project.type) type = 'Wind';
      else if ('biogas' in project.type) type = 'Biogas';
      typeMap[type] = (typeMap[type] ?? 0) + Number(inv.amount);
    });
    return Object.entries(typeMap).map(([name, value]) => ({ name, value }));
  }, [investments, projects]);

  const performanceData = useMemo(() => {
    if (investments.length === 0) {
      return [
        { name: 'Jan', value: 0 },
        { name: 'Feb', value: 0 },
        { name: 'Mar', value: 0 },
        { name: 'Apr', value: 0 },
        { name: 'May', value: 0 },
        { name: 'Jun', value: 0 },
      ];
    }
    const total = investments.reduce((sum, i) => sum + Number(i.expected_returns), 0);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((name, i) => ({
      name,
      value: Math.round(total * (0.6 + i * 0.08)),
    }));
  }, [investments]);

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Portfolio</h1>
        <p>Track your investment performance</p>
      </div>

      {/* Table */}
      <div className="rounded-2xl p-5 mb-6" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        <h2 className="section-title">Investments</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-10 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
            ))}
          </div>
        ) : tableData.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm" style={{ color: '#5a5a5a' }}>No investments yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Amount Invested</th>
                  <th>Current Value</th>
                  <th>ROI %</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map(row => (
                  <tr key={row.id}>
                    <td className="font-medium" style={{ color: '#e8e8e8' }}>{row.projectName}</td>
                    <td>{formatCurrency(row.amountInvested)}</td>
                    <td style={{ color: '#3faf7f' }}>{formatCurrency(row.currentValue)}</td>
                    <td style={{ color: '#4a90e2' }}>{row.roi}%</td>
                    <td>{row.duration} months</td>
                    <td><StatusBadge status={row.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="section-title">Portfolio Allocation</h2>
          <DarkPieChart data={allocationData} />
        </div>
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="section-title">Performance Overview</h2>
          <DarkLineChart
            data={performanceData}
            series={[{ key: 'value', label: 'Portfolio Value', color: '#3faf7f' }]}
            yAxisFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
          />
        </div>
      </div>
    </AppLayout>
  );
}
