import React from 'react';
import {
  createRouter,
  createRootRoute,
  createRoute,
  RouterProvider,
  Outlet,
  Navigate,
} from '@tanstack/react-router';
import { AuthProvider } from './lib/authContext';
import { RoleGuard } from './components/auth/RoleGuard';
import { Role } from './backend';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/auth/AuthPage';
import InvestorDashboard from './pages/investor/InvestorDashboard';
import InvestorPortfolio from './pages/investor/InvestorPortfolio';
import DiscoverProjects from './pages/investor/DiscoverProjects';
import InvestorTransactions from './pages/investor/InvestorTransactions';
import InvestorFunds from './pages/investor/InvestorFunds';
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import BuyerMarketplace from './pages/buyer/BuyerMarketplace';
import BuyerOrders from './pages/buyer/BuyerOrders';
import BuyerImpactAnalytics from './pages/buyer/BuyerImpactAnalytics';
import BuyerSubscription from './pages/buyer/BuyerSubscription';
import SellerDashboard from './pages/seller/SellerDashboard';
import SellerAddListing from './pages/seller/SellerAddListing';
import SellerSales from './pages/seller/SellerSales';
import SellerRevenueAnalytics from './pages/seller/SellerRevenueAnalytics';
import SellerForecast from './pages/seller/SellerForecast';
import ProfilePage from './pages/profile/ProfilePage';

// Root route
const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

// Public routes
const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const authInvestorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/investor',
  component: () => <AuthPage role={Role.investor} />,
});

const authBuyerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/buyer',
  component: () => <AuthPage role={Role.buyer} />,
});

const authSellerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/seller',
  component: () => <AuthPage role={Role.seller} />,
});

// Investor routes
const investorDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/investor/dashboard',
  component: () => (
    <RoleGuard requiredRole={Role.investor}>
      <InvestorDashboard />
    </RoleGuard>
  ),
});

const investorPortfolioRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/investor/portfolio',
  component: () => (
    <RoleGuard requiredRole={Role.investor}>
      <InvestorPortfolio />
    </RoleGuard>
  ),
});

const investorDiscoverRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/investor/discover',
  component: () => (
    <RoleGuard requiredRole={Role.investor}>
      <DiscoverProjects />
    </RoleGuard>
  ),
});

const investorTransactionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/investor/transactions',
  component: () => (
    <RoleGuard requiredRole={Role.investor}>
      <InvestorTransactions />
    </RoleGuard>
  ),
});

const investorFundsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/investor/funds',
  component: () => (
    <RoleGuard requiredRole={Role.investor}>
      <InvestorFunds />
    </RoleGuard>
  ),
});

const investorProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/investor/profile',
  component: () => (
    <RoleGuard requiredRole={Role.investor}>
      <ProfilePage />
    </RoleGuard>
  ),
});

// Buyer routes
const buyerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/buyer/dashboard',
  component: () => (
    <RoleGuard requiredRole={Role.buyer}>
      <BuyerDashboard />
    </RoleGuard>
  ),
});

const buyerMarketplaceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/buyer/marketplace',
  component: () => (
    <RoleGuard requiredRole={Role.buyer}>
      <BuyerMarketplace />
    </RoleGuard>
  ),
});

const buyerOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/buyer/orders',
  component: () => (
    <RoleGuard requiredRole={Role.buyer}>
      <BuyerOrders />
    </RoleGuard>
  ),
});

const buyerImpactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/buyer/impact',
  component: () => (
    <RoleGuard requiredRole={Role.buyer}>
      <BuyerImpactAnalytics />
    </RoleGuard>
  ),
});

const buyerSubscriptionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/buyer/subscription',
  component: () => (
    <RoleGuard requiredRole={Role.buyer}>
      <BuyerSubscription />
    </RoleGuard>
  ),
});

const buyerProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/buyer/profile',
  component: () => (
    <RoleGuard requiredRole={Role.buyer}>
      <ProfilePage />
    </RoleGuard>
  ),
});

// Seller routes
const sellerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/dashboard',
  component: () => (
    <RoleGuard requiredRole={Role.seller}>
      <SellerDashboard />
    </RoleGuard>
  ),
});

const sellerAddListingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/add-listing',
  component: () => (
    <RoleGuard requiredRole={Role.seller}>
      <SellerAddListing />
    </RoleGuard>
  ),
});

const sellerSalesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/sales',
  component: () => (
    <RoleGuard requiredRole={Role.seller}>
      <SellerSales />
    </RoleGuard>
  ),
});

const sellerAnalyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/analytics',
  component: () => (
    <RoleGuard requiredRole={Role.seller}>
      <SellerRevenueAnalytics />
    </RoleGuard>
  ),
});

const sellerForecastRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/forecast',
  component: () => (
    <RoleGuard requiredRole={Role.seller}>
      <SellerForecast />
    </RoleGuard>
  ),
});

const sellerProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seller/profile',
  component: () => (
    <RoleGuard requiredRole={Role.seller}>
      <ProfilePage />
    </RoleGuard>
  ),
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  authInvestorRoute,
  authBuyerRoute,
  authSellerRoute,
  investorDashboardRoute,
  investorPortfolioRoute,
  investorDiscoverRoute,
  investorTransactionsRoute,
  investorFundsRoute,
  investorProfileRoute,
  buyerDashboardRoute,
  buyerMarketplaceRoute,
  buyerOrdersRoute,
  buyerImpactRoute,
  buyerSubscriptionRoute,
  buyerProfileRoute,
  sellerDashboardRoute,
  sellerAddListingRoute,
  sellerSalesRoute,
  sellerAnalyticsRoute,
  sellerForecastRoute,
  sellerProfileRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
