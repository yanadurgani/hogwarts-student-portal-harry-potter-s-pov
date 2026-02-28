import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetUser, useBuyEnergy, useGetListings } from '../../hooks/useQueries';
import { formatCurrency } from '../../lib/utils';
import { EnergyType } from '../../backend';
import { CreditCard, CheckCircle, Zap, Wind, Leaf } from 'lucide-react';

interface Subscription {
  energyType: EnergyType;
  kwhPerMonth: number;
  active: boolean;
  createdAt: string;
}

const SUB_KEY = 'greengrid_subscription';

function loadSubscription(userId: string): Subscription | null {
  try {
    const raw = localStorage.getItem(`${SUB_KEY}_${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveSubscription(userId: string, sub: Subscription) {
  try {
    localStorage.setItem(`${SUB_KEY}_${userId}`, JSON.stringify(sub));
  } catch { /* ignore */ }
}

function clearSubscription(userId: string) {
  try {
    localStorage.removeItem(`${SUB_KEY}_${userId}`);
  } catch { /* ignore */ }
}

const energyTypeConfig: Record<EnergyType, { label: string; icon: React.ReactNode; color: string }> = {
  [EnergyType.solar]: { label: 'Solar', icon: <Zap size={16} />, color: '#e2924a' },
  [EnergyType.wind]: { label: 'Wind', icon: <Wind size={16} />, color: '#4a90e2' },
  [EnergyType.biogas]: { label: 'Biogas', icon: <Leaf size={16} />, color: '#3faf7f' },
};

export default function BuyerSubscription() {
  const { session } = useAuthContext();
  const { data: user } = useGetUser(session?.userId ?? null);
  const { data: listings = [] } = useGetListings();
  const buyMutation = useBuyEnergy();

  const userId = session?.userId.toString() ?? '';
  const [subscription, setSubscription] = useState<Subscription | null>(() => loadSubscription(userId));
  const [energyType, setEnergyType] = useState<EnergyType>(EnergyType.solar);
  const [kwhAmount, setKwhAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [processing, setProcessing] = useState(false);

  const walletBalance = user ? Number(user.digital_wallet.balance) : 0;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const kwh = Number(kwhAmount);
    if (!kwh || kwh <= 0) { setError('Enter a valid kWh amount'); return; }
    const sub: Subscription = {
      energyType,
      kwhPerMonth: kwh,
      active: true,
      createdAt: new Date().toLocaleDateString('en-IN'),
    };
    saveSubscription(userId, sub);
    setSubscription(sub);
    setSuccess('Subscription activated successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleCancel = () => {
    clearSubscription(userId);
    setSubscription(null);
    setKwhAmount('');
  };

  const handleProcessNow = async () => {
    if (!subscription || !session) return;
    setProcessing(true);
    setError('');
    try {
      const matchingListings = listings.filter(
        l => l.energy_type === subscription.energyType && l.availability && l.quantity > 0n
      );
      if (matchingListings.length === 0) {
        setError('No available listings for your subscription energy type.');
        setProcessing(false);
        return;
      }
      const listing = matchingListings[0];
      const qty = Math.min(subscription.kwhPerMonth, Number(listing.quantity));
      const totalCost = qty * Number(listing.price);
      if (totalCost > walletBalance) {
        setError(`Insufficient balance. Need ${formatCurrency(totalCost)}.`);
        setProcessing(false);
        return;
      }
      await buyMutation.mutateAsync({
        buyerId: session.userId,
        listingId: listing.id,
        quantity: BigInt(qty),
      });
      setSuccess(`Processed ${qty} kWh purchase successfully!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to process subscription purchase.');
    }
    setProcessing(false);
  };

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Subscription</h1>
        <p>Set up automatic monthly energy purchases</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Setup form */}
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <div className="flex items-center gap-2 mb-4">
            <CreditCard size={18} style={{ color: '#4a90e2' }} />
            <h2 className="font-semibold text-sm" style={{ color: '#e8e8e8' }}>
              {subscription ? 'Active Subscription' : 'Set Up Subscription'}
            </h2>
          </div>

          {subscription ? (
            <div>
              <div
                className="p-4 rounded-xl mb-4"
                style={{ backgroundColor: '#252525', border: '1px solid #3faf7f30' }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle size={16} style={{ color: '#3faf7f' }} />
                  <span className="text-sm font-medium" style={{ color: '#3faf7f' }}>Subscription Active</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#6a6a6a' }}>Energy Type</span>
                    <span style={{ color: '#e8e8e8' }}>{energyTypeConfig[subscription.energyType].label}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#6a6a6a' }}>Monthly Amount</span>
                    <span style={{ color: '#e8e8e8' }}>{subscription.kwhPerMonth} kWh/month</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#6a6a6a' }}>Started</span>
                    <span style={{ color: '#e8e8e8' }}>{subscription.createdAt}</span>
                  </div>
                </div>
              </div>

              {error && <p className="text-xs mb-3" style={{ color: '#e05555' }}>{error}</p>}
              {success && <p className="text-xs mb-3" style={{ color: '#3faf7f' }}>{success}</p>}

              <div className="flex gap-3">
                <button
                  onClick={handleProcessNow}
                  disabled={processing || buyMutation.isPending}
                  className="btn-primary flex-1 justify-center"
                >
                  {processing ? 'Processing...' : 'Process Now'}
                </button>
                <button onClick={handleCancel} className="btn-secondary flex-1 justify-center">
                  Cancel Subscription
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Energy Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.values(EnergyType) as EnergyType[]).map(type => {
                    const conf = energyTypeConfig[type];
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEnergyType(type)}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all text-xs font-medium"
                        style={{
                          backgroundColor: energyType === type ? `${conf.color}20` : '#252525',
                          border: `1px solid ${energyType === type ? conf.color + '60' : '#2e2e2e'}`,
                          color: energyType === type ? conf.color : '#6a6a6a',
                        }}
                      >
                        {conf.icon}
                        {conf.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                  Monthly Amount (kWh)
                </label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g. 100"
                  value={kwhAmount}
                  onChange={e => setKwhAmount(e.target.value)}
                  min="1"
                  required
                />
              </div>
              {error && <p className="text-xs" style={{ color: '#e05555' }}>{error}</p>}
              <button type="submit" className="btn-primary w-full justify-center">
                Activate Subscription
              </button>
            </form>
          )}
        </div>

        {/* Info card */}
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="font-semibold text-sm mb-4" style={{ color: '#e8e8e8' }}>How It Works</h2>
          <div className="space-y-4">
            {[
              { step: '1', title: 'Choose Energy Type', desc: 'Select Solar, Wind, or Biogas energy for your subscription.' },
              { step: '2', title: 'Set Monthly Amount', desc: 'Specify how many kWh you want to purchase each month.' },
              { step: '3', title: 'Auto Deduction', desc: 'Funds are automatically deducted from your wallet each month.' },
              { step: '4', title: 'Track Impact', desc: 'Monitor your CO₂ savings in the Impact Analytics section.' },
            ].map(item => (
              <div key={item.step} className="flex gap-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                  style={{ backgroundColor: '#3faf7f20', color: '#3faf7f' }}
                >
                  {item.step}
                </div>
                <div>
                  <div className="text-sm font-medium" style={{ color: '#e8e8e8' }}>{item.title}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#6a6a6a' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 p-3 rounded-xl" style={{ backgroundColor: '#252525' }}>
            <div className="flex justify-between text-xs">
              <span style={{ color: '#6a6a6a' }}>Wallet Balance</span>
              <span style={{ color: '#e8e8e8' }}>{formatCurrency(walletBalance)}</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
