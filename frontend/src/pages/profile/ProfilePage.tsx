import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/Layout/AppLayout';
import { useAuthContext } from '../../lib/authContext';
import { useGetUser, useUpdateUserProfile } from '../../hooks/useQueries';
import { Role } from '../../backend';
import { User, Phone, Mail, Shield, CheckCircle, XCircle, Save } from 'lucide-react';

export default function ProfilePage() {
  const { session } = useAuthContext();
  const { data: user, isLoading } = useGetUser(session?.userId ?? null);
  const updateMutation = useUpdateUserProfile();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone_number);
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Name is required'); return; }
    if (!session) return;
    try {
      await updateMutation.mutateAsync({
        userId: session.userId,
        name: name.trim(),
        phone_number: phone.trim(),
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to update profile. Please try again.');
    }
  };

  const roleConfig = {
    [Role.investor]: { label: 'Investor', color: '#4a90e2' },
    [Role.buyer]: { label: 'Buyer', color: '#3faf7f' },
    [Role.seller]: { label: 'Seller', color: '#e2924a' },
  };

  const roleConf = session ? roleConfig[session.role] : null;

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Profile</h1>
        <p>Manage your account information</p>
      </div>

      <div className="max-w-lg">
        {/* Avatar card */}
        <div
          className="rounded-2xl p-5 mb-5 flex items-center gap-4"
          style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{ backgroundColor: `${roleConf?.color ?? '#3faf7f'}20`, color: roleConf?.color ?? '#3faf7f' }}
          >
            {session?.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div>
            <div className="font-semibold" style={{ color: '#e8e8e8' }}>{session?.name}</div>
            <div className="text-sm mt-0.5" style={{ color: '#6a6a6a' }}>{session?.email}</div>
            {roleConf && (
              <span
                className="inline-block text-xs px-2 py-0.5 rounded-md font-medium mt-1.5"
                style={{ backgroundColor: `${roleConf.color}20`, color: roleConf.color }}
              >
                {roleConf.label}
              </span>
            )}
          </div>
        </div>

        {/* Edit form */}
        <div className="rounded-2xl p-5" style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}>
          <h2 className="font-semibold text-sm mb-4" style={{ color: '#e8e8e8' }}>Account Details</h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-10 rounded-xl animate-pulse" style={{ backgroundColor: '#3a3a3a' }} />
              ))}
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                  <span className="flex items-center gap-1.5"><User size={12} /> Full Name</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>

              {/* Email (read-only) */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                  <span className="flex items-center gap-1.5"><Mail size={12} /> Email</span>
                </label>
                <input
                  type="email"
                  className="form-input opacity-60"
                  value={session?.email ?? ''}
                  readOnly
                />
                <p className="text-xs mt-1" style={{ color: '#5a5a5a' }}>Email cannot be changed</p>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                  <span className="flex items-center gap-1.5"><Phone size={12} /> Phone Number</span>
                </label>
                <input
                  type="tel"
                  className="form-input"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                />
              </div>

              {/* PAN (Investor only) */}
              {session?.role === Role.investor && user && (
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9a9a9a' }}>
                    <span className="flex items-center gap-1.5"><Shield size={12} /> PAN Number</span>
                  </label>
                  <input
                    type="text"
                    className="form-input opacity-60"
                    value={user.pan_number ?? 'Not provided'}
                    readOnly
                  />
                  <div className="flex items-center gap-1.5 mt-1.5">
                    {user.pan_verified ? (
                      <>
                        <CheckCircle size={12} style={{ color: '#3faf7f' }} />
                        <span className="text-xs" style={{ color: '#3faf7f' }}>PAN Verified</span>
                      </>
                    ) : (
                      <>
                        <XCircle size={12} style={{ color: '#e2924a' }} />
                        <span className="text-xs" style={{ color: '#e2924a' }}>PAN Not Verified</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Wallet Balance */}
              {user && (
                <div className="p-3 rounded-xl" style={{ backgroundColor: '#252525' }}>
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#6a6a6a' }}>Wallet Balance</span>
                    <span className="font-semibold" style={{ color: '#e8e8e8' }}>
                      ₹{Number(user.digital_wallet.balance).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}

              {error && <p className="text-xs" style={{ color: '#e05555' }}>{error}</p>}
              {success && (
                <div className="flex items-center gap-2 text-xs" style={{ color: '#3faf7f' }}>
                  <CheckCircle size={14} />
                  Profile updated successfully!
                </div>
              )}

              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="btn-primary w-full justify-center py-3"
              >
                <Save size={16} />
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 text-center" style={{ borderTop: '1px solid #2a2a2a' }}>
        <p className="text-xs" style={{ color: '#3a3a3a' }}>
          © {new Date().getFullYear()} GreenGrid Exchange · Built with ❤️ using{' '}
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
    </AppLayout>
  );
}
