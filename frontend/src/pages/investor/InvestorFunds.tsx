import React, { useState } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetUser, useGetWalletTransactions, useFundWallet, useWithdrawFunds } from '../../hooks/useQueries';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Wallet, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Type } from '../../backend';

export default function InvestorFunds() {
  const { session } = useAuthContext();
  const { data: user, isLoading: userLoading } = useGetUser(session?.userId ?? null);
  const { data: transactions = [], isLoading: txLoading } = useGetWalletTransactions(session?.userId ?? null);
  const fundMutation = useFundWallet();
  const withdrawMutation = useWithdrawFunds();

  const [addAmount, setAddAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [addError, setAddError] = useState('');
  const [withdrawError, setWithdrawError] = useState('');
  const [addSuccess, setAddSuccess] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  const walletBalance = user ? Number(user.digital_wallet.balance) : 0;

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    const amount = Number(addAmount);
    if (!amount || amount <= 0) { setAddError('Enter a valid amount'); return; }
    try {
      await fundMutation.mutateAsync({ userId: session!.userId, amount: BigInt(amount) });
      setAddAmount('');
      setAddSuccess(true);
      setTimeout(() => setAddSuccess(false), 2000);
    } catch {
      setAddError('Failed to add funds. Please try again.');
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError('');
    const amount = Number(withdrawAmount);
    if (!amount || amount <= 0) { setWithdrawError('Enter a valid amount'); return; }
    if (amount > walletBalance) { setWithdrawError('Insufficient balance'); return; }
    try {
      await withdrawMutation.mutateAsync({ userId: session!.userId, amount: BigInt(amount) });
      setWithdrawAmount('');
      setWithdrawSuccess(true);
      setTimeout(() => setWithdrawSuccess(false), 2000);
    } catch {
      setWithdrawError('Failed to withdraw. Please try again.');
    }
  };

  const sortedTx = [...transactions].sort((a, b) => Number(b.date) - Number(a.date));

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Funds</h1>
        <p>Manage your wallet balance</p>
      </div>

      {/* Wallet Balance */}
      <div
        className="rounded-2xl p-6 mb-6 flex items-center gap-4"
        style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
      >
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: '#3faf7f20' }}
        >
          <Wallet size={24} style={{ color: '#3faf7f' }} />
        </div>
        <div>
          <div className="text-xs" style={{ color: '#6a6a6a' }}>Wallet Balance</div>
          {userLoading ? (
            <div className="h-8 w-32 rounded-lg animate-pulse mt-1" style={{ backgroundColor: '#3a3a3a' }} />
          ) : (
            <div className="text-3xl font-bold mt-0.5" style={{ color: '#e8e8e8' }}>
              {formatCurrency(walletBalance)}
            </div>
          )}
        </div>
      </div>

      {/* Add / Withdraw */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <div className="flex items-center gap-2 mb-4">
            <ArrowDownLeft size={18} style={{ color: '#3faf7f' }} />
            <h2 className="font-semibold text-sm" style={{ color: '#e8e8e8' }}>Add Funds</h2>
          </div>
          <form onSubmit={handleAddFunds} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Amount (₹)</label>
              <input
                type="number"
                className="form-input"
                placeholder="Enter amount"
                value={addAmount}
                onChange={e => setAddAmount(e.target.value)}
                min="1"
              />
              {addError && <p className="text-xs mt-1" style={{ color: '#e05555' }}>{addError}</p>}
              {addSuccess && <p className="text-xs mt-1" style={{ color: '#3faf7f' }}>Funds added successfully!</p>}
            </div>
            <button type="submit" disabled={fundMutation.isPending} className="btn-primary w-full justify-center">
              {fundMutation.isPending ? 'Processing...' : 'Add Funds'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <div className="flex items-center gap-2 mb-4">
            <ArrowUpRight size={18} style={{ color: '#e2924a' }} />
            <h2 className="font-semibold text-sm" style={{ color: '#e8e8e8' }}>Withdraw Funds</h2>
          </div>
          <form onSubmit={handleWithdraw} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Amount (₹)</label>
              <input
                type="number"
                className="form-input"
                placeholder="Enter amount"
                value={withdrawAmount}
                onChange={e => setWithdrawAmount(e.target.value)}
                min="1"
                max={walletBalance}
              />
              {withdrawError && <p className="text-xs mt-1" style={{ color: '#e05555' }}>{withdrawError}</p>}
              {withdrawSuccess && <p className="text-xs mt-1" style={{ color: '#3faf7f' }}>Withdrawal successful!</p>}
            </div>
            <button type="submit" disabled={withdrawMutation.isPending} className="btn-secondary w-full justify-center">
              {withdrawMutation.isPending ? 'Processing...' : 'Withdraw'}
            </button>
          </form>
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
        <h2 className="section-title">Transaction History</h2>
        {txLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-10 rounded-lg animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />)}
          </div>
        ) : sortedTx.length === 0 ? (
          <p className="text-sm py-6 text-center" style={{ color: '#5a5a5a' }}>No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {sortedTx.map(tx => (
                  <tr key={tx.id.toString()}>
                    <td>
                      <TxTypeBadge type={tx.type} />
                    </td>
                    <td className="font-medium" style={{ color: tx.type === Type.add ? '#3faf7f' : '#e05555' }}>
                      {tx.type === Type.add ? '+' : '-'}{formatCurrency(tx.amount)}
                    </td>
                    <td>{formatDate(tx.date)}</td>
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

function TxTypeBadge({ type }: { type: Type }) {
  const config = {
    [Type.add]: { label: 'Credit', color: '#3faf7f', bg: '#3faf7f20' },
    [Type.withdraw]: { label: 'Debit', color: '#e05555', bg: '#e0555520' },
    [Type.purchase]: { label: 'Purchase', color: '#e2924a', bg: '#e2924a20' },
  };
  const c = config[type];
  return (
    <span className="text-xs px-2 py-0.5 rounded-md font-medium" style={{ backgroundColor: c.bg, color: c.color }}>
      {c.label}
    </span>
  );
}
