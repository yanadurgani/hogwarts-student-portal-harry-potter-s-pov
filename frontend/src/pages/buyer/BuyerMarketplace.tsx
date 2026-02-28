import React, { useState, useMemo } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetListings, useGetUser, useBuyEnergy } from '../../hooks/useQueries';
import { formatCurrency } from '../../lib/utils';
import { EnergyType } from '../../backend';
import { Zap, Wind, Leaf, X, ShoppingCart } from 'lucide-react';

const energyTypeConfig: Record<EnergyType, { label: string; icon: React.ReactNode; color: string }> = {
  [EnergyType.solar]: { label: 'Solar', icon: <Zap size={14} />, color: '#e2924a' },
  [EnergyType.wind]: { label: 'Wind', icon: <Wind size={14} />, color: '#4a90e2' },
  [EnergyType.biogas]: { label: 'Biogas', icon: <Leaf size={14} />, color: '#3faf7f' },
};

export default function BuyerMarketplace() {
  const { session } = useAuthContext();
  const { data: listings = [], isLoading } = useGetListings();
  const { data: user } = useGetUser(session?.userId ?? null);
  const buyMutation = useBuyEnergy();

  const [filterType, setFilterType] = useState<EnergyType | 'all'>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortByAvailability, setSortByAvailability] = useState(false);

  const [selectedListing, setSelectedListing] = useState<bigint | null>(null);
  const [buyQty, setBuyQty] = useState('');
  const [buyError, setBuyError] = useState('');
  const [buySuccess, setBuySuccess] = useState(false);

  const walletBalance = user ? Number(user.digital_wallet.balance) : 0;

  const filteredListings = useMemo(() => {
    let result = listings.filter(l => l.availability && l.quantity > 0n);

    if (filterType !== 'all') {
      result = result.filter(l => l.energy_type === filterType);
    }
    if (minPrice) {
      result = result.filter(l => Number(l.price) >= Number(minPrice));
    }
    if (maxPrice) {
      result = result.filter(l => Number(l.price) <= Number(maxPrice));
    }
    if (sortByAvailability) {
      result = [...result].sort((a, b) => Number(b.quantity) - Number(a.quantity));
    }
    return result;
  }, [listings, filterType, minPrice, maxPrice, sortByAvailability]);

  const selectedListingData = listings.find(l => l.id === selectedListing);

  const handleBuy = async () => {
    if (!session || !selectedListing || !selectedListingData) return;
    setBuyError('');
    const qty = Number(buyQty);
    if (!qty || qty <= 0) { setBuyError('Enter a valid quantity'); return; }
    if (qty > Number(selectedListingData.quantity)) {
      setBuyError(`Only ${selectedListingData.quantity} kWh available`);
      return;
    }
    const totalCost = qty * Number(selectedListingData.price);
    if (totalCost > walletBalance) {
      setBuyError(`Insufficient funds. Need ${formatCurrency(totalCost)}, have ${formatCurrency(walletBalance)}`);
      return;
    }
    try {
      await buyMutation.mutateAsync({
        buyerId: session.userId,
        listingId: selectedListing,
        quantity: BigInt(qty),
      });
      setBuySuccess(true);
      setTimeout(() => {
        setSelectedListing(null);
        setBuyQty('');
        setBuySuccess(false);
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Insufficient')) {
        setBuyError('Insufficient wallet balance');
      } else if (msg.includes('quantity')) {
        setBuyError('Insufficient quantity available');
      } else {
        setBuyError('Purchase failed. Please try again.');
      }
    }
  };

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Marketplace</h1>
        <p>Buy renewable energy directly from producers</p>
      </div>

      {/* Filters */}
      <div
        className="rounded-2xl p-4 mb-6 flex flex-wrap gap-3 items-end"
        style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
      >
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Energy Type</label>
          <select
            className="form-input text-sm"
            style={{ width: '140px' }}
            value={filterType}
            onChange={e => setFilterType(e.target.value as EnergyType | 'all')}
          >
            <option value="all">All Types</option>
            <option value={EnergyType.solar}>Solar</option>
            <option value={EnergyType.wind}>Wind</option>
            <option value={EnergyType.biogas}>Biogas</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Min Price (₹/kWh)</label>
          <input
            type="number"
            className="form-input text-sm"
            style={{ width: '120px' }}
            placeholder="0"
            value={minPrice}
            onChange={e => setMinPrice(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Max Price (₹/kWh)</label>
          <input
            type="number"
            className="form-input text-sm"
            style={{ width: '120px' }}
            placeholder="∞"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
          />
        </div>
        <button
          onClick={() => setSortByAvailability(!sortByAvailability)}
          className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-all`}
          style={{
            backgroundColor: sortByAvailability ? '#3faf7f20' : '#252525',
            color: sortByAvailability ? '#3faf7f' : '#9a9a9a',
            border: `1px solid ${sortByAvailability ? '#3faf7f40' : '#2e2e2e'}`,
          }}
        >
          Sort by Availability
        </button>
        <button
          onClick={() => { setFilterType('all'); setMinPrice(''); setMaxPrice(''); setSortByAvailability(false); }}
          className="px-3 py-2.5 rounded-xl text-xs font-medium transition-all"
          style={{ backgroundColor: '#252525', color: '#6a6a6a', border: '1px solid #2e2e2e' }}
        >
          Reset
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-56 rounded-2xl animate-pulse" style={{ backgroundColor: '#2c2c2c' }} />
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <ShoppingCart size={40} style={{ color: '#3a3a3a' }} />
          <p className="text-sm mt-3" style={{ color: '#5a5a5a' }}>No listings match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredListings.map(listing => {
            const typeConf = energyTypeConfig[listing.energy_type];
            const co2PerUnit = 10; // kg CO2 per kWh
            return (
              <div
                key={listing.id.toString()}
                className="rounded-2xl p-5 flex flex-col gap-4 transition-all duration-150"
                style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${typeConf.color}20`, color: typeConf.color }}
                    >
                      {typeConf.icon}
                    </div>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: '#e8e8e8' }}>{typeConf.label} Energy</div>
                      <div className="text-xs" style={{ color: '#6a6a6a' }}>Seller #{listing.seller_id.toString()}</div>
                    </div>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded-md font-medium"
                    style={{ backgroundColor: '#3faf7f20', color: '#3faf7f' }}
                  >
                    Available
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>Available</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#e8e8e8' }}>
                      {Number(listing.quantity).toLocaleString()} kWh
                    </div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>Price / kWh</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#4a90e2' }}>
                      {formatCurrency(listing.price)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>CO₂ Saved / kWh</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#3faf7f' }}>
                      {co2PerUnit} kg
                    </div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: '#6a6a6a' }}>Min Cost</div>
                    <div className="text-sm font-semibold mt-0.5" style={{ color: '#e8e8e8' }}>
                      {formatCurrency(listing.price)}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedListing(listing.id);
                    setBuyQty('');
                    setBuyError('');
                    setBuySuccess(false);
                  }}
                  className="btn-primary justify-center w-full"
                >
                  Buy Energy
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Buy Modal */}
      {selectedListing && selectedListingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
            onClick={() => setSelectedListing(null)}
          />
          <div
            className="relative w-full max-w-sm rounded-2xl p-6 z-10"
            style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold" style={{ color: '#e8e8e8' }}>
                Buy {energyTypeConfig[selectedListingData.energy_type].label} Energy
              </h3>
              <button onClick={() => setSelectedListing(null)} style={{ color: '#6a6a6a' }}>
                <X size={18} />
              </button>
            </div>

            <div className="p-3 rounded-xl mb-4" style={{ backgroundColor: '#252525' }}>
              <div className="flex justify-between text-xs mb-1">
                <span style={{ color: '#6a6a6a' }}>Price per kWh</span>
                <span style={{ color: '#4a90e2' }}>{formatCurrency(selectedListingData.price)}</span>
              </div>
              <div className="flex justify-between text-xs mb-1">
                <span style={{ color: '#6a6a6a' }}>Available</span>
                <span style={{ color: '#e8e8e8' }}>{Number(selectedListingData.quantity)} kWh</span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: '#6a6a6a' }}>Your Balance</span>
                <span style={{ color: '#e8e8e8' }}>{formatCurrency(walletBalance)}</span>
              </div>
            </div>

            {buySuccess ? (
              <div className="text-center py-4">
                <div className="text-2xl mb-2">✅</div>
                <p className="text-sm font-medium" style={{ color: '#3faf7f' }}>Purchase successful!</p>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                    Quantity (kWh)
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Enter quantity"
                    value={buyQty}
                    onChange={e => setBuyQty(e.target.value)}
                    min="1"
                    max={Number(selectedListingData.quantity)}
                  />
                  {buyQty && Number(buyQty) > 0 && (
                    <p className="text-xs mt-1" style={{ color: '#6a6a6a' }}>
                      Total: {formatCurrency(Number(buyQty) * Number(selectedListingData.price))}
                    </p>
                  )}
                  {buyError && <p className="text-xs mt-1" style={{ color: '#e05555' }}>{buyError}</p>}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setSelectedListing(null)} className="btn-secondary flex-1 justify-center">
                    Cancel
                  </button>
                  <button
                    onClick={handleBuy}
                    disabled={buyMutation.isPending}
                    className="btn-primary flex-1 justify-center"
                  >
                    {buyMutation.isPending ? 'Processing...' : 'Confirm'}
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
