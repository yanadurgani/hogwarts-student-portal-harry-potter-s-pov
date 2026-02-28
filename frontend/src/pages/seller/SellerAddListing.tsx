import React, { useState } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useAddListing } from '../../hooks/useQueries';
import { EnergyType } from '../../backend';
import { PlusCircle, CheckCircle, Zap, Wind, Leaf } from 'lucide-react';

const energyTypeConfig: Record<EnergyType, { label: string; icon: React.ReactNode; color: string }> = {
  [EnergyType.solar]: { label: 'Solar', icon: <Zap size={18} />, color: '#e2924a' },
  [EnergyType.wind]: { label: 'Wind', icon: <Wind size={18} />, color: '#4a90e2' },
  [EnergyType.biogas]: { label: 'Biogas', icon: <Leaf size={18} />, color: '#3faf7f' },
};

export default function SellerAddListing() {
  const { session } = useAuthContext();
  const addListingMutation = useAddListing();

  const [energyType, setEnergyType] = useState<EnergyType>(EnergyType.solar);
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [availability, setAvailability] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const qty = Number(quantity);
    const prc = Number(price);
    if (!qty || qty <= 0) { setError('Enter a valid quantity'); return; }
    if (!prc || prc <= 0) { setError('Enter a valid price'); return; }
    if (!session) return;

    try {
      await addListingMutation.mutateAsync({
        sellerId: session.userId,
        energy_type: energyType,
        quantity: BigInt(qty),
        price: BigInt(prc),
        availability,
      });
      setSuccess(true);
      setQuantity('');
      setPrice('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg || 'Failed to create listing. Please try again.');
    }
  };

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Add Listing</h1>
        <p>Create a new energy listing for the marketplace</p>
      </div>

      <div className="max-w-lg">
        <div className="rounded-2xl p-6" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <div className="flex items-center gap-2 mb-5">
            <PlusCircle size={18} style={{ color: '#3faf7f' }} />
            <h2 className="font-semibold text-sm" style={{ color: '#e8e8e8' }}>New Energy Listing</h2>
          </div>

          {success && (
            <div
              className="flex items-center gap-2 p-3 rounded-xl mb-4 text-sm"
              style={{ backgroundColor: '#3faf7f20', border: '1px solid #3faf7f40', color: '#3faf7f' }}
            >
              <CheckCircle size={16} />
              Listing created successfully! It's now visible in the marketplace.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Energy Type */}
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: '#9a9a9a' }}>Energy Type</label>
              <div className="grid grid-cols-3 gap-3">
                {(Object.values(EnergyType) as EnergyType[]).map(type => {
                  const conf = energyTypeConfig[type];
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEnergyType(type)}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all"
                      style={{
                        backgroundColor: energyType === type ? `${conf.color}20` : '#252525',
                        border: `1px solid ${energyType === type ? conf.color + '60' : '#2e2e2e'}`,
                        color: energyType === type ? conf.color : '#6a6a6a',
                      }}
                    >
                      {conf.icon}
                      <span className="text-xs font-medium">{conf.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                Quantity (kWh)
              </label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 500"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                min="1"
                required
              />
            </div>

            {/* Price */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                Price per kWh (₹)
              </label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 8"
                value={price}
                onChange={e => setPrice(e.target.value)}
                min="1"
                required
              />
            </div>

            {/* Availability */}
            <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: '#252525' }}>
              <div>
                <div className="text-sm font-medium" style={{ color: '#e8e8e8' }}>Available Now</div>
                <div className="text-xs mt-0.5" style={{ color: '#6a6a6a' }}>Make this listing visible in the marketplace</div>
              </div>
              <button
                type="button"
                onClick={() => setAvailability(!availability)}
                className="relative w-10 h-5 rounded-full transition-all"
                style={{ backgroundColor: availability ? '#3faf7f' : '#3a3a3a' }}
              >
                <div
                  className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                  style={{
                    backgroundColor: '#fff',
                    left: availability ? '22px' : '2px',
                  }}
                />
              </button>
            </div>

            {error && (
              <p className="text-xs" style={{ color: '#e05555' }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={addListingMutation.isPending}
              className="btn-primary w-full justify-center py-3"
            >
              {addListingMutation.isPending ? 'Creating...' : 'Create Listing'}
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
