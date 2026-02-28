import React, { useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { useAuthContext } from '../../lib/authContext';
import { Role } from '../../backend';
import {
  LayoutDashboard, Briefcase, Search, ArrowLeftRight, Wallet,
  User, LogOut, ShoppingCart, Package, BarChart2, CreditCard,
  PlusCircle, TrendingUp, Zap, Menu, X, Bell, Leaf
} from 'lucide-react';
import NotificationsDropdown from './NotificationsDropdown';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

function getNavItems(role: Role): NavItem[] {
  if (role === Role.investor) {
    return [
      { label: 'Dashboard', path: '/investor/dashboard', icon: <LayoutDashboard size={18} /> },
      { label: 'Portfolio', path: '/investor/portfolio', icon: <Briefcase size={18} /> },
      { label: 'Discover Projects', path: '/investor/discover', icon: <Search size={18} /> },
      { label: 'Transactions', path: '/investor/transactions', icon: <ArrowLeftRight size={18} /> },
      { label: 'Funds', path: '/investor/funds', icon: <Wallet size={18} /> },
      { label: 'Profile', path: '/investor/profile', icon: <User size={18} /> },
    ];
  }
  if (role === Role.buyer) {
    return [
      { label: 'Dashboard', path: '/buyer/dashboard', icon: <LayoutDashboard size={18} /> },
      { label: 'Marketplace', path: '/buyer/marketplace', icon: <ShoppingCart size={18} /> },
      { label: 'Orders', path: '/buyer/orders', icon: <Package size={18} /> },
      { label: 'Impact Analytics', path: '/buyer/impact', icon: <BarChart2 size={18} /> },
      { label: 'Subscription', path: '/buyer/subscription', icon: <CreditCard size={18} /> },
      { label: 'Profile', path: '/buyer/profile', icon: <User size={18} /> },
    ];
  }
  // seller
  return [
    { label: 'Dashboard', path: '/seller/dashboard', icon: <LayoutDashboard size={18} /> },
    { label: 'Add Listing', path: '/seller/add-listing', icon: <PlusCircle size={18} /> },
    { label: 'Sales', path: '/seller/sales', icon: <Package size={18} /> },
    { label: 'Revenue Analytics', path: '/seller/analytics', icon: <TrendingUp size={18} /> },
    { label: 'Forecast', path: '/seller/forecast', icon: <Zap size={18} /> },
    { label: 'Profile', path: '/seller/profile', icon: <User size={18} /> },
  ];
}

function getRoleLabel(role: Role): string {
  if (role === Role.investor) return 'Investor';
  if (role === Role.buyer) return 'Buyer';
  return 'Seller';
}

function getRoleColor(role: Role): string {
  if (role === Role.investor) return '#4a90e2';
  if (role === Role.buyer) return '#3faf7f';
  return '#e2924a';
}

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { session, logout } = useAuthContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  if (!session) return null;

  const navItems = getNavItems(session.role);
  const roleLabel = getRoleLabel(session.role);
  const roleColor = getRoleColor(session.role);

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={`flex flex-col h-full ${mobile ? 'w-full' : 'w-60'}`}
      style={{ backgroundColor: '#1a1a1a', borderRight: '1px solid #2a2a2a' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: '1px solid #2a2a2a' }}>
        <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ backgroundColor: '#3faf7f20' }}>
          <Leaf size={18} style={{ color: '#3faf7f' }} />
        </div>
        <div>
          <div className="text-sm font-semibold" style={{ color: '#e8e8e8' }}>GreenGrid</div>
          <div className="text-xs" style={{ color: '#5a5a5a' }}>Exchange</div>
        </div>
      </div>

      {/* Role badge */}
      <div className="px-5 py-3">
        <span
          className="text-xs font-medium px-2 py-1 rounded-md"
          style={{ backgroundColor: `${roleColor}20`, color: roleColor }}
        >
          {roleLabel}
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="px-3 py-4" style={{ borderTop: '1px solid #2a2a2a' }}>
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
            style={{ backgroundColor: `${roleColor}30`, color: roleColor }}
          >
            {session.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate" style={{ color: '#e8e8e8' }}>{session.name}</div>
            <div className="text-xs truncate" style={{ color: '#5a5a5a' }}>{session.email}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="sidebar-link w-full"
          style={{ color: '#e05555' }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#1e1e1e' }}>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col flex-shrink-0" style={{ width: '240px' }}>
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 z-10">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top nav */}
        <header
          className="flex items-center justify-between px-4 md:px-6 py-3 flex-shrink-0"
          style={{ backgroundColor: '#1a1a1a', borderBottom: '1px solid #2a2a2a', height: '56px' }}
        >
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-1.5 rounded-lg transition-colors"
              style={{ color: '#9a9a9a' }}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="hidden md:block text-sm font-medium" style={{ color: '#6a6a6a' }}>
              GreenGrid Exchange
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationsDropdown />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
