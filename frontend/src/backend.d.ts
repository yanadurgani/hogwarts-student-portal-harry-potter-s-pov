import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type RETURN = bigint;
export interface Profile {
    id: bigint;
    joinDate: bigint;
    name: string;
    role: Role;
    digital_wallet: DigitalWallet;
    email: string;
    pan_verified: boolean;
    pan_number?: string;
    passwordHash: string;
    phone_number: string;
}
export interface Details__2 {
    id: ID;
    roi: RETURN;
    duration: bigint;
    funded_amount: bigint;
    name: string;
    type: Type__1;
    funding_goal: bigint;
    risk_level: RiskLevel;
    carbon_offset: bigint;
}
export type ID = bigint;
export interface AddListingArgs {
    energy_type: EnergyType;
    availability: boolean;
    quantity: bigint;
    price: bigint;
}
export interface Details__1 {
    id: ID;
    date: bigint;
    type: Type;
    user_id: bigint;
    amount: bigint;
}
export interface Details {
    id: ID;
    status: Status;
    expected_returns: bigint;
    investor_id: bigint;
    project_id: ID;
    amount: bigint;
}
export interface Details__4 {
    id: ID;
    date: bigint;
    seller_id: bigint;
    units: bigint;
    buyer_id: bigint;
    amount: bigint;
    co2_saved: bigint;
}
export interface DigitalWallet {
    balance: bigint;
}
export interface Details__3 {
    id: ID;
    energy_type: EnergyType;
    availability: boolean;
    seller_id: bigint;
    quantity: bigint;
    price: bigint;
}
export interface UserProfile {
    name: string;
    role: Role;
    email: string;
    pan_verified: boolean;
    pan_number?: string;
    phone_number: string;
}
export enum EnergyType {
    wind = "wind",
    solar = "solar",
    biogas = "biogas"
}
export enum RiskLevel {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum Role {
    seller = "seller",
    buyer = "buyer",
    investor = "investor"
}
export enum Status {
    active = "active",
    cancelled = "cancelled",
    completed = "completed"
}
export enum Type {
    add = "add",
    withdraw = "withdraw",
    purchase = "purchase"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addListing(sellerId: bigint, listing: AddListingArgs): Promise<void>;
    addProject(name: string, type: Type__1, roi: bigint, risk_level: RiskLevel, duration: bigint, funding_goal: bigint, carbon_offset: bigint): Promise<Details__2>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    buyEnergy(buyerId: bigint, listingId: bigint, quantity: bigint): Promise<void>;
    fundWallet(userId: bigint, amount: bigint): Promise<void>;
    getAllUsers(): Promise<Array<Profile>>;
    getBuyerTransactions(buyerId: bigint): Promise<Array<Details__4>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getInvestorInvestments(investorId: bigint): Promise<Array<Details>>;
    getListings(): Promise<Array<Details__3>>;
    getListingsByEnergyType(energyType: EnergyType): Promise<Array<Details__3>>;
    getListingsByPriceRange(minPrice: bigint, maxPrice: bigint): Promise<Array<Details__3>>;
    getListingsBySeller(sellerId: bigint): Promise<Array<Details__3>>;
    getProjects(): Promise<Array<Details__2>>;
    getUser(userId: bigint): Promise<Profile | null>;
    getUserByEmail(email: string): Promise<Profile | null>;
    getUserByName(name: string): Promise<Profile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWalletTransactions(userId: bigint): Promise<Array<Details__1>>;
    invest(investorId: bigint, projectId: bigint, amount: bigint): Promise<Details>;
    isCallerAdmin(): Promise<boolean>;
    isPanVerified(userId: bigint): Promise<boolean>;
    login(email: string, passwordHash: string): Promise<Profile | null>;
    register(name: string, email: string, passwordHash: string, role: Role, phone_number: string, pan_number: string | null): Promise<Profile | null>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateUserProfile(userId: bigint, name: string, phone_number: string): Promise<void>;
    verifyPan(userId: bigint): Promise<void>;
    withdrawFunds(userId: bigint, amount: bigint): Promise<void>;
}
