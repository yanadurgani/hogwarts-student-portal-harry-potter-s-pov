import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Leaf, Eye, EyeOff, ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { useLogin, useRegister } from '../../hooks/useQueries';
import { useAuthContext } from '../../lib/authContext';
import { Role } from '../../backend';
import { simpleHash } from '../../lib/utils';

interface AuthPageProps {
  role: Role;
}

const roleConfig = {
  [Role.investor]: {
    label: 'Investor',
    color: '#4a90e2',
    dashboardPath: '/investor/dashboard',
  },
  [Role.buyer]: {
    label: 'Buyer',
    color: '#3faf7f',
    dashboardPath: '/buyer/dashboard',
  },
  [Role.seller]: {
    label: 'Seller',
    color: '#e2924a',
    dashboardPath: '/seller/dashboard',
  },
};

export default function AuthPage({ role }: AuthPageProps) {
  const navigate = useNavigate();
  const { login: setSession } = useAuthContext();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPan, setRegPan] = useState('');

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const config = roleConfig[role];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const passwordHash = simpleHash(loginPassword);
      const user = await loginMutation.mutateAsync({ email: loginEmail, passwordHash });
      if (!user) {
        setError('Invalid email or password');
        return;
      }
      if (user.role !== role) {
        setError(`This account is registered as a ${user.role}. Please use the correct login page.`);
        return;
      }
      setSession({ userId: user.id, role: user.role, name: user.name, email: user.email });
      navigate({ to: config.dashboardPath });
    } catch (err) {
      setError('Login failed. Please try again.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (role === Role.investor && !regPan.trim()) {
      setError('PAN Number is required for investors');
      return;
    }
    try {
      const passwordHash = simpleHash(regPassword);
      const user = await registerMutation.mutateAsync({
        name: regName,
        email: regEmail,
        passwordHash,
        role,
        phone_number: regPhone,
        pan_number: role === Role.investor ? regPan : null,
      });
      if (!user) {
        setError('Email already registered. Please login instead.');
        return;
      }
      setSession({ userId: user.id, role: user.role, name: user.name, email: user.email });
      navigate({ to: config.dashboardPath });
    } catch (err) {
      setError('Registration failed. Please try again.');
    }
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: '#1e1e1e' }}
    >
      <div className="w-full max-w-md">
        {/* Back button */}
        <button
          onClick={() => navigate({ to: '/' })}
          className="flex items-center gap-2 text-sm mb-6 transition-colors"
          style={{ color: '#6a6a6a' }}
        >
          <ArrowLeft size={16} />
          Back to role selection
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${config.color}20` }}
          >
            <Leaf size={20} style={{ color: config.color }} />
          </div>
          <div>
            <h1 className="text-xl font-semibold" style={{ color: '#e8e8e8' }}>GreenGrid Exchange</h1>
            <p className="text-xs" style={{ color: '#6a6a6a' }}>{config.label} Portal</p>
          </div>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
        >
          {/* Tabs */}
          <div className="flex" style={{ borderBottom: '1px solid #2e2e2e' }}>
            {(['login', 'register'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); }}
                className="flex-1 py-3.5 text-sm font-medium transition-colors capitalize"
                style={{
                  color: tab === t ? config.color : '#6a6a6a',
                  borderBottom: tab === t ? `2px solid ${config.color}` : '2px solid transparent',
                  backgroundColor: 'transparent',
                }}
              >
                {t === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <div className="p-6">
            {error && (
              <div
                className="flex items-center gap-2 p-3 rounded-xl mb-4 text-sm"
                style={{ backgroundColor: '#e0555520', border: '1px solid #e0555540', color: '#e05555' }}
              >
                <XCircle size={16} />
                {error}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Email</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-input pr-10"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: '#5a5a5a' }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full justify-center py-3 mt-2"
                  style={{ backgroundColor: config.color }}
                >
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="John Doe"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Email</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-input pr-10"
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: '#5a5a5a' }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>Phone Number</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="+91 98765 43210"
                    value={regPhone}
                    onChange={e => setRegPhone(e.target.value)}
                    required
                  />
                </div>
                {role === Role.investor && (
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                      PAN Number <span style={{ color: '#e05555' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="ABCDE1234F"
                      value={regPan}
                      onChange={e => setRegPan(e.target.value.toUpperCase())}
                      maxLength={10}
                      required
                    />
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <XCircle size={12} style={{ color: '#e2924a' }} />
                      <span className="text-xs" style={{ color: '#e2924a' }}>Not Verified</span>
                    </div>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full justify-center py-3 mt-2"
                  style={{ backgroundColor: config.color }}
                >
                  {isLoading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Role badge */}
        <div className="flex justify-center mt-4">
          <span
            className="text-xs px-3 py-1 rounded-full"
            style={{ backgroundColor: `${config.color}15`, color: config.color, border: `1px solid ${config.color}30` }}
          >
            {config.label} Account
          </span>
        </div>
      </div>
    </div>
  );
}
