import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { type Details__4 } from '../backend';

// Since there's no getSellerTransactions endpoint, we store seller transactions
// in localStorage when they happen (via buyEnergy) and retrieve them here.
// As a workaround, we track seller transaction IDs in localStorage.

const SELLER_TX_KEY = 'greengrid_seller_transactions';

export function recordSellerTransaction(tx: Details__4) {
  try {
    const existing = getStoredSellerTransactions();
    const updated = [...existing.filter(t => t.id !== tx.id), tx];
    localStorage.setItem(SELLER_TX_KEY, JSON.stringify(updated.map(t => ({
      ...t,
      id: t.id.toString(),
      buyer_id: t.buyer_id.toString(),
      seller_id: t.seller_id.toString(),
      units: t.units.toString(),
      amount: t.amount.toString(),
      co2_saved: t.co2_saved.toString(),
      date: t.date.toString(),
    }))));
  } catch {
    // ignore
  }
}

function getStoredSellerTransactions(): Details__4[] {
  try {
    const raw = localStorage.getItem(SELLER_TX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map((t: Record<string, string>) => ({
      id: BigInt(t.id),
      buyer_id: BigInt(t.buyer_id),
      seller_id: BigInt(t.seller_id),
      units: BigInt(t.units),
      amount: BigInt(t.amount),
      co2_saved: BigInt(t.co2_saved),
      date: BigInt(t.date),
    }));
  } catch {
    return [];
  }
}

export function useGetSellerTransactions(sellerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Details__4[]>({
    queryKey: ['sellerTransactions', sellerId?.toString()],
    queryFn: async () => {
      if (!actor || sellerId === null) return [];
      const stored = getStoredSellerTransactions();
      return stored.filter(t => t.seller_id === sellerId);
    },
    enabled: !!actor && !isFetching && sellerId !== null,
  });
}
