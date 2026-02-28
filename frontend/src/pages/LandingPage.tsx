import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Leaf, Zap, TrendingUp } from 'lucide-react';

type RoleOption = 'investor' | 'buyer' | 'seller';

const roles: { value: RoleOption; label: string; description: string; icon: React.ReactNode; color: string }[] = [
  {
    value: 'investor',
    label: 'Investor',
    description: 'Fund renewable energy projects and earn returns',
    icon: <TrendingUp size={20} />,
    color: '#4a90e2',
  },
  {
    value: 'buyer',
    label: 'Buyer',
    description: 'Purchase clean energy directly from producers',
    icon: <Zap size={20} />,
    color: '#3faf7f',
  },
  {
    value: 'seller',
    label: 'Seller',
    description: 'List and sell your renewable energy output',
    icon: <Leaf size={20} />,
    color: '#e2924a',
  },
];

export default function LandingPage() {
  const [selectedRole, setSelectedRole] = useState<RoleOption | null>(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (!selectedRole) return;
    navigate({ to: `/auth/${selectedRole}` });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundColor: '#1e1e1e',
        backgroundImage: 'url(/assets/generated/greengrid-landing-bg.dim_1920x1080.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(20,20,20,0.82)' }} />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ backgroundColor: '#3faf7f20', border: '1px solid #3faf7f40' }}
          >
            <img
              src="/assets/generated/greengrid-logo.dim_256x256.png"
              alt="GreenGrid Logo"
              className="w-8 h-8 object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3faf7f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>';
              }}
            />
          </div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: '#e8e8e8' }}>
            GreenGrid Exchange
          </h1>
          <p className="text-sm mt-2 text-center" style={{ color: '#6a6a6a' }}>
            Decentralized Renewable Energy Marketplace
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-6"
          style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
        >
          <h2 className="text-base font-semibold mb-1" style={{ color: '#e8e8e8' }}>
            Select your role
          </h2>
          <p className="text-xs mb-5" style={{ color: '#6a6a6a' }}>
            Choose how you want to participate in the platform
          </p>

          <div className="space-y-3 mb-6">
            {roles.map((role) => (
              <button
                key={role.value}
                onClick={() => setSelectedRole(role.value)}
                className="w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-150 text-left"
                style={{
                  backgroundColor: selectedRole === role.value ? `${role.color}15` : '#252525',
                  border: `1px solid ${selectedRole === role.value ? role.color + '60' : '#2e2e2e'}`,
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${role.color}20`, color: role.color }}
                >
                  {role.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium" style={{ color: '#e8e8e8' }}>{role.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#6a6a6a' }}>{role.description}</div>
                </div>
                <div
                  className="w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center"
                  style={{
                    borderColor: selectedRole === role.value ? role.color : '#3a3a3a',
                    backgroundColor: selectedRole === role.value ? role.color : 'transparent',
                  }}
                >
                  {selectedRole === role.value && (
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#fff' }} />
                  )}
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={handleContinue}
            disabled={!selectedRole}
            className="btn-primary w-full justify-center py-3"
          >
            Continue
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-xs mt-6" style={{ color: '#3a3a3a' }}>
          Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'greengrid-exchange')}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#3faf7f' }}
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
