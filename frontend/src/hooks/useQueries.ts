import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Role, EnergyType, type Profile, type Details, type Details__2, type Details__3, type Details__4, type Details__1 } from '../backend';

// ---- User queries ----

export function useGetUser(userId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Profile | null>({
    queryKey: ['user', userId?.toString()],
    queryFn: async () => {
      if (!actor || userId === null) return null;
      return actor.getUser(userId);
    },
    enabled: !!actor && !isFetching && userId !== null,
  });
}

export function useLogin() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({ email, passwordHash }: { email: string; passwordHash: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.login(email, passwordHash);
    },
  });
}

export function useRegister() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      name, email, passwordHash, role, phone_number, pan_number,
    }: {
      name: string;
      email: string;
      passwordHash: string;
      role: Role;
      phone_number: string;
      pan_number: string | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.register(name, email, passwordHash, role, phone_number, pan_number);
    },
  });
}

export function useUpdateUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, name, phone_number }: { userId: bigint; name: string; phone_number: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateUserProfile(userId, name, phone_number);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['user', vars.userId.toString()] });
    },
  });
}

// ---- Wallet queries ----

export function useGetWalletTransactions(userId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Details__1[]>({
    queryKey: ['walletTransactions', userId?.toString()],
    queryFn: async () => {
      if (!actor || userId === null) return [];
      return actor.getWalletTransactions(userId);
    },
    enabled: !!actor && !isFetching && userId !== null,
  });
}

export function useFundWallet() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, amount }: { userId: bigint; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.fundWallet(userId, amount);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['user', vars.userId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['walletTransactions', vars.userId.toString()] });
    },
  });
}

export function useWithdrawFunds() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, amount }: { userId: bigint; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.withdrawFunds(userId, amount);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['user', vars.userId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['walletTransactions', vars.userId.toString()] });
    },
  });
}

// ---- Projects queries ----

export function useGetProjects() {
  const { actor, isFetching } = useActor();
  return useQuery<Details__2[]>({
    queryKey: ['projects'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProjects();
    },
    enabled: !!actor && !isFetching,
  });
}

// ---- Investment queries ----

export function useGetInvestorInvestments(investorId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Details[]>({
    queryKey: ['investments', investorId?.toString()],
    queryFn: async () => {
      if (!actor || investorId === null) return [];
      return actor.getInvestorInvestments(investorId);
    },
    enabled: !!actor && !isFetching && investorId !== null,
  });
}

export function useInvest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ investorId, projectId, amount }: { investorId: bigint; projectId: bigint; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.invest(investorId, projectId, amount);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['investments', vars.investorId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['user', vars.investorId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['walletTransactions', vars.investorId.toString()] });
    },
  });
}

// ---- Energy Listings queries ----

export function useGetListings() {
  const { actor, isFetching } = useActor();
  return useQuery<Details__3[]>({
    queryKey: ['listings'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getListings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetListingsBySeller(sellerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Details__3[]>({
    queryKey: ['listings', 'seller', sellerId?.toString()],
    queryFn: async () => {
      if (!actor || sellerId === null) return [];
      return actor.getListingsBySeller(sellerId);
    },
    enabled: !!actor && !isFetching && sellerId !== null,
  });
}

export function useAddListing() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      sellerId,
      energy_type,
      quantity,
      price,
      availability,
    }: {
      sellerId: bigint;
      energy_type: EnergyType;
      quantity: bigint;
      price: bigint;
      availability: boolean;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addListing(sellerId, { energy_type, quantity, price, availability });
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['listings', 'seller', vars.sellerId.toString()] });
    },
  });
}

// ---- Energy Transaction queries ----

export function useGetBuyerTransactions(buyerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Details__4[]>({
    queryKey: ['buyerTransactions', buyerId?.toString()],
    queryFn: async () => {
      if (!actor || buyerId === null) return [];
      return actor.getBuyerTransactions(buyerId);
    },
    enabled: !!actor && !isFetching && buyerId !== null,
  });
}

export function useBuyEnergy() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ buyerId, listingId, quantity }: { buyerId: bigint; listingId: bigint; quantity: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.buyEnergy(buyerId, listingId, quantity);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['buyerTransactions', vars.buyerId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['user', vars.buyerId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

// ---- Seller transactions (derived from energy transactions) ----
// We fetch all buyer transactions and filter by seller on the client side
// since there's no getSellerTransactions backend method
export function useGetAllEnergyTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery<Details__4[]>({
    queryKey: ['allEnergyTransactions'],
    queryFn: async () => {
      if (!actor) return [];
      // We can't get all transactions directly, return empty for now
      // Seller transactions are fetched per-buyer
      return [];
    },
    enabled: !!actor && !isFetching,
  });
}
