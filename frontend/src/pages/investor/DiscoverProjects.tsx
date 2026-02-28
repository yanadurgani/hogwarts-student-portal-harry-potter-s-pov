import React, { useState } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetProjects, useGetUser, useInvest } from '../../hooks/useQueries';
import { formatCurrency } from '../../lib/utils';
import { RiskLevel } from '../../backend';
import { X, Zap, Wind, Leaf, TrendingUp } from 'lucide-react';

const riskConfig = {
  [RiskLevel.low]: { label: 'Low', color: '#3faf7f', bg: '#3faf7f20' },
  [RiskLevel.medium]: { label: 'Medium', color: '#e2924a', bg: '#e2924a20' },
  [RiskLevel.high]: { label: 'High', color: '#e05555', bg: '#e0555520' },
};

function getTypeIcon(type: { solar?: null; wind?: null; biogas?: null }) {
  if ('solar' in type) return <Zap size={16} style={{ color: '#e2924a' }} />;
  if ('wind' in type) return <Wind size={16} style={{ color: '#4a90e2' }} />;
  return <Leaf size={16} style={{ color: '#3faf7f' }} />;
}

function getTypeLabel(type: { solar?: null; wind?: null; biogas?: null }) {
  if ('solar' in type) return 'Solar';
  if ('wind' in type) return 'Wind';
  return 'Biogas';
}

export default function DiscoverProjects() {
  const { session } = useAuthContext();
  const { data: projects = [], isLoading } = useGetProjects();
  const { data: user } = useGetUser(session?.userId ?? null);
  const investMutation = useInvest();

  const [selectedProject, setSelectedProject] = useState<bigint | null>(null);
  const [investAmount, setInvestAmount] = useState('');
  const [investError, setInvestError] = useState('');
  const [investSuccess, setInvestSuccess] = useState(false);

  const walletBalance = user ? Number(user.digital_wallet.balance) : 0;
  const project = projects.find(p => p.id === selectedProject);

  const handleInvest = async () => {
    if (!session || !selectedProject) return;
    setInvestError('');
    const amount = Number(investAmount);
    if (!amount || amount <= 0) {
      setInvestError('Please enter a valid amount');
      return;
    }
    if (amount > walletBalance) {
      setInvestError(`Insufficient funds. Your balance: ${formatCurrency(walletBalance)}`);
      return;
    }
    try {
      await investMutation.mutateAsync({
        investorId: session.userId,
        projectId: selectedProject,
        amount: BigInt(amount),
      });
      setInvestSuccess(true);
      setTimeout(() => {
        setSelectedProject(null);
        setInvestAmount('');
        setInvestSuccess(false);
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Investment failed';
      setInvestError(msg.includes('Insufficient') ? 'Insufficient wallet balance' : 'Investment failed. Please try again.');
    }
  };

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Discover Projects</h1>
        <p>Invest in renewable energy projects and earn returns</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 rounded-2xl animate-pulse" style={{ backgroundColor: '#2c2c2c' }} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <TrendingUp size={40} style={{ color: '#3a3a3a' }} />
          <p className="text-sm mt-3" style={{ color: '#5a5a5a' }}>No projects available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(proj => {
            const fundingPct = proj.funding_goal > 0n
              ? Math.min(100, Math.round(Number(proj.funded_amount) / Number(proj.funding_goal) * 100))
              : 0;
            const risk = riskConfig[proj.risk_level];
            return (
              <div
                key={proj.id.toString()}
                className="rounded-2xl p-5 flex flex-col gap-4 transition-all duration-150"
                style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm" style={{ color: '#e8e8e8' }}>{proj.name}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      {getTypeIcon(proj.type)}
                      <span className="text-xs" style={{ color: '#6a6a6a' }}>{getTypeLabel(proj.type)}</span>
                    </div>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded-md font-medium"
                    style={{ backgroundColor: risk.bg, color: risk.color }}
                  >
                    {risk.label} Risk
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>Expected ROI</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#3faf7f' }}>{Number(proj.roi)}%</div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>Duration</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#e8e8e8' }}>{Number(proj.duration)} mo</div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>Carbon Offset</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#3faf7f' }}>{Number(proj.carbon_offset)} t CO₂</div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>Goal</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#e8e8e8' }}>{formatCurrency(proj.funding_goal)}</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5" style={{ color: '#6a6a6a' }}>
                    <span>Funded</span>
                    <span>{fundingPct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#3a3a3a' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${fundingPct}%`, backgroundColor: '#3faf7f' }}
                    />
                  </div>
                  <div className="text-xs mt-1" style={{ color: '#5a5a5a' }}>
                    {formatCurrency(proj.funded_amount)} of {formatCurrency(proj.funding_goal)}
                  </div>
                </div>

                <button
                  onClick={() => { setSelectedProject(proj.id); setInvestAmount(''); setInvestError(''); setInvestSuccess(false); }}
                  className="btn-primary justify-center w-full"
                >
                  Invest Now
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Invest Modal */}
      {selectedProject && project && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setSelectedProject(null)} />
          <div
            className="relative w-full max-w-sm rounded-2xl p-6 z-10"
            style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold" style={{ color: '#e8e8e8' }}>Invest in {project.name}</h3>
              <button onClick={() => setSelectedProject(null)} style={{ color: '#6a6a6a' }}>
                <X size={18} />
              </button>
            </div>

            <div className="p-3 rounded-xl mb-4" style={{ backgroundColor: '#252525' }}>
              <div className="flex justify-between text-xs mb-1">
                <span style={{ color: '#6a6a6a' }}>Expected ROI</span>
                <span style={{ color: '#3faf7f' }}>{Number(project.roi)}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: '#6a6a6a' }}>Your Balance</span>
                <span style={{ color: '#e8e8e8' }}>{formatCurrency(walletBalance)}</span>
              </div>
            </div>

            {investSuccess ? (
              <div className="text-center py-4">
                <div className="text-2xl mb-2">✅</div>
                <p className="text-sm font-medium" style={{ color: '#3faf7f' }}>Investment successful!</p>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                    Investment Amount (₹)
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Enter amount"
                    value={investAmount}
                    onChange={e => setInvestAmount(e.target.value)}
                    min="1"
                  />
                  {investError && (
                    <p className="text-xs mt-1.5" style={{ color: '#e05555' }}>{investError}</p>
                  )}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setSelectedProject(null)} className="btn-secondary flex-1 justify-center">
                    Cancel
                  </button>
                  <button
                    onClick={handleInvest}
                    disabled={investMutation.isPending}
                    className="btn-primary flex-1 justify-center"
                  >
                    {investMutation.isPending ? 'Processing...' : 'Confirm'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
