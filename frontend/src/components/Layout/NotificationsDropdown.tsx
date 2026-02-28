import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useAuthContext } from '../../lib/authContext';

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
}

function getDefaultNotifications(role: string): Notification[] {
  if (role === 'investor') {
    return [
      { id: '1', message: 'Your investment in Solar Farm Alpha is active', time: '2h ago', read: false },
      { id: '2', message: 'New project available: Wind Energy Beta', time: '5h ago', read: false },
      { id: '3', message: 'Portfolio value updated', time: '1d ago', read: true },
    ];
  }
  if (role === 'buyer') {
    return [
      { id: '1', message: 'Energy purchase confirmed – 50 kWh Solar', time: '1h ago', read: false },
      { id: '2', message: 'New listing available in your area', time: '3h ago', read: false },
      { id: '3', message: 'Monthly impact report ready', time: '2d ago', read: true },
    ];
  }
  return [
    { id: '1', message: 'Your listing has been purchased', time: '30m ago', read: false },
    { id: '2', message: 'Revenue credited to wallet', time: '2h ago', read: false },
    { id: '3', message: 'Listing expiring soon', time: '1d ago', read: true },
  ];
}

export default function NotificationsDropdown() {
  const { session } = useAuthContext();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(
    () => getDefaultNotifications(session?.role ?? 'buyer')
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl transition-colors"
        style={{ color: '#9a9a9a', backgroundColor: open ? '#2c2c2c' : 'transparent' }}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-xs flex items-center justify-center font-medium"
            style={{ backgroundColor: '#3faf7f', color: '#fff' }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-full mt-2 w-80 rounded-2xl shadow-card z-20 overflow-hidden"
            style={{ backgroundColor: '#2c2c2c', border: '1px solid #2e2e2e' }}
          >
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #2e2e2e' }}>
              <span className="text-sm font-semibold" style={{ color: '#e8e8e8' }}>Notifications</span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs"
                  style={{ color: '#3faf7f' }}
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-72 overflow-y-auto">
              {notifications.map(n => (
                <div
                  key={n.id}
                  className="px-4 py-3 flex items-start gap-3 transition-colors"
                  style={{
                    borderBottom: '1px solid #252525',
                    backgroundColor: n.read ? 'transparent' : '#252525',
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{ backgroundColor: n.read ? '#3a3a3a' : '#3faf7f' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs" style={{ color: '#c8c8c8' }}>{n.message}</p>
                    <p className="text-xs mt-0.5" style={{ color: '#5a5a5a' }}>{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
