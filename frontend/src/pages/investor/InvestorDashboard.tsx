import React, { useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetUser } from '../../hooks/useQueries';
import { useGetInvestorInvestments } from '../../hooks/useQueries';
import { useGetProjects } from '../../hooks/useQueries';
import { formatCurrency } from '../../lib/utils';
import { TrendingUp, TrendingDown, Wallet, Leaf, Briefcase, Shield } from 'lucide-react';
import { Status } from '../../backend';

function computeRiskProfile(investments: { amount: bigint; project_id: bigint }[], projects: { id: bigint; duration: bigint; type: { solar?: null; wind?: null; biogas?: null } }[]): 'Conservative' | 'Moderate' | 'Aggressive' {
  if (investments.length === 0) return 'Conservative';
  const totalInvested = investments.reduce((sum, i) => sum + Number(i.amount), 0);
  const uniqueProjects = new Set(investments.map(i => i.project_id.toString())).size;
  const avgAmount = totalInvested / investments.length;
  const projectTypes = new Set(
    investments.map(inv => {
      const proj = projects.find(p => p.id === inv.project_id);
      if (!proj) return 'unknown';
      if ('solar' in proj.type) return 'solar';
      if ('wind' in proj.type) return 'wind';
      return 'biogas';
    })
  ).size;

  let score = 0;
  if (avgAmount > 50000) score += 2;
  else if (avgAmount > 10000) score += 1;
  if (uniqueProjects >= 3) score += 2;
  else if (uniqueProjects >= 2) score += 1;
  if (projectTypes >= 2) score += 1;

  if (score >= 4) return 'Aggressive';
  if (score >= 2) return 'Moderate';
  return 'Conservative';
}

const riskColors = {
  Conservative: '#4a90e2',
  Moderate: '#e2924a',
  Aggressive: '#e05555',
};

export default function InvestorDashboard() {
  const { session } = useAuthContext();
  const { data: user, isLoading: userLoading } = useGetUser(session?.userId ?? null);
  const { data: investments = [], isLoading: invLoading } = useGetInvestorInvestments(session?.userId ?? null);
  const { data: projects = [] } = useGetProjects();

  const metrics = useMemo(() => {
    const totalInvested = investments.reduce((sum, i) => sum + Number(i.amount), 0);
    const totalExpected = investments.reduce((sum, i) => sum + Number(i.expected_returns), 0);
    const portfolioValue = totalExpected;
    const pnl = portfolioValue - totalInvested;
    const walletBalance = user ? Number(user.digital_wallet.balance) : 0;
    const carbonImpact = investments.length * 120; // estimated kg CO2 offset per investment
    return { totalInvested, portfolioValue, pnl, walletBalance, carbonImpact };
  }, [investments, user]);

  const riskProfile = useMemo(() => computeRiskProfile(investments, projects), [investments, projects]);

  const isLoading = userLoading || invLoading;

  return (
    <AppLayout>
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold" style={{ color: '#e8e8e8' }}>
              Welcome back, {session?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm mt-1" style={{ color: '#6a6a6a' }}>
              Here's your investment overview
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
            style={{
              backgroundColor: `${riskColors[riskProfile]}15`,
              color: riskColors[riskProfile],
              border: `1px solid ${riskColors[riskProfile]}30`,
            }}
          >
            <Shield size={14} />
            {riskProfile} Investor
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        <MetricCard
          title="Portfolio Value"
          value={formatCurrency(metrics.portfolioValue)}
          icon={<Briefcase size={18} />}
          color="#4a90e2"
          loading={isLoading}
        />
        <MetricCard
          title="Total Invested"
          value={formatCurrency(metrics.totalInvested)}
          icon={<Wallet size={18} />}
          color="#3faf7f"
          loading={isLoading}
        />
        <MetricCard
          title="Current P&L"
          value={formatCurrency(Math.abs(metrics.pnl))}
          icon={metrics.pnl >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
          color={metrics.pnl >= 0 ? '#3faf7f' : '#e05555'}
          valueColor={metrics.pnl >= 0 ? '#3faf7f' : '#e05555'}
          prefix={metrics.pnl >= 0 ? '+' : '-'}
          loading={isLoading}
        />
        <MetricCard
          title="Available Funds"
          value={formatCurrency(metrics.walletBalance)}
          icon={<Wallet size={18} />}
          color="#e2924a"
          loading={isLoading}
        />
        <MetricCard
          title="Carbon Impact"
          value={`${metrics.carbonImpact.toLocaleString()} kg`}
          icon={<Leaf size={18} />}
          color="#3faf7f"
          subtitle="CO₂ offset"
          loading={isLoading}
        />
      </div>

      {/* Recent Investments */}
      <div
        className="rounded-2xl p-5"
        style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
      >
        <h2 className="section-title">Recent Investments</h2>
        {investments.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm" style={{ color: '#5a5a5a' }}>No investments yet. Discover projects to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Amount</th>
                  <th>Expected Returns</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {investments.slice(0, 5).map((inv) => {
                  const project = projects.find(p => p.id === inv.project_id);
                  return (
                    <tr key={inv.id.toString()}>
                      <td>{project?.name ?? `Project #${inv.project_id}`}</td>
                      <td>{formatCurrency(inv.amount)}</td>
                      <td style={{ color: '#3faf7f' }}>{formatCurrency(inv.expected_returns)}</td>
                      <td>
                        <StatusBadge status={inv.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function MetricCard({
  title, value, icon, color, valueColor, prefix, subtitle, loading,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  valueColor?: string;
  prefix?: string;
  subtitle?: string;
  loading?: boolean;
}) {
  return (
    <div className="metric-card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium" style={{ color: '#6a6a6a' }}>{title}</span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}20`, color }}
        >
          {icon}
        </div>
      </div>
      {loading ? (
        <div className="h-7 w-24 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
      ) : (
        <div className="text-xl font-semibold" style={{ color: valueColor ?? '#e8e8e8' }}>
          {prefix}{value}
        </div>
      )}
      {subtitle && <div className="text-xs mt-1" style={{ color: '#5a5a5a' }}>{subtitle}</div>}
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const config = {
    [Status.active]: { label: 'Active', color: '#3faf7f', bg: '#3faf7f20' },
    [Status.completed]: { label: 'Completed', color: '#6a6a6a', bg: '#3a3a3a' },
    [Status.cancelled]: { label: 'Cancelled', color: '#e05555', bg: '#e0555520' },
  };
  const c = config[status];
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-md font-medium"
      style={{ backgroundColor: c.bg, color: c.color }}
    >
      {c.label}
    </span>
  );
}
