'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import api from '@/lib/axios';

// Module-level cache so notifications survive component remounts
let _notifCache = null;
let _notifCacheTime = 0;
const NOTIF_TTL = 60_000; // 1 minute

export default function TopNav() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState(_notifCache?.slice(0, 5) ?? []);
  const [unreadCount, setUnreadCount] = useState(_notifCache?.filter(n => !n.isRead).length ?? 0);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    if (_notifCache && Date.now() - _notifCacheTime < NOTIF_TTL) return;
    try {
      const { data } = await api.get('/notifications');
      _notifCache = data.notifications;
      _notifCacheTime = Date.now();
      setNotifications(data.notifications.slice(0, 5));
      setUnreadCount(data.notifications.filter(n => !n.isRead).length);
    } catch {}
  }, []);

  useEffect(() => {
    fetchNotifications();
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [fetchNotifications]);

  const handleLogout = () => { logout(); router.push('/login'); };

  return (
    <div className="h-16 px-6 flex items-center justify-between"
      style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', boxShadow: '0 2px 8px var(--shadow-card)', transition: 'background 0.3s, border-color 0.3s' }}>
      <div />
      <div className="flex items-center space-x-2">

        {/* Theme toggle */}
        <button onClick={toggle}
          className="p-2 rounded-xl btn-press transition-all duration-200"
          title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.color = 'var(--primary)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
          {dark ? (
            /* Sun icon */
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
          ) : (
            /* Moon icon */
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl btn-press transition-all duration-200"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.color = 'var(--primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 text-white text-xs rounded-full flex items-center justify-center font-bold"
                style={{ background: 'var(--primary)', fontSize: '10px' }}>{unreadCount}</span>
            )}
          </button>
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl shadow-xl z-50 overflow-hidden animate-scaleIn"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', transformOrigin: 'top right' }}>
              <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <h3 className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Notifications</h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0
                  ? <div className="p-4 text-center text-sm" style={{ color: 'var(--text-faint)' }}>No notifications</div>
                  : notifications.map(n => (
                    <div key={n._id} className="p-4 border-b transition-colors"
                      style={{ borderColor: 'var(--border-light)', background: !n.isRead ? 'rgba(139,0,0,0.06)' : 'transparent' }}>
                      <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{n.title}</p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{n.message}</p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>{new Date(n.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))}
              </div>
              <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <button onClick={() => { router.push('/notifications'); setShowNotifications(false); }}
                  className="text-sm font-medium" style={{ color: 'var(--primary)' }}>View all</button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl btn-press transition-all duration-200"
            style={{ border: '1px solid var(--border)' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)' }}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-sm font-semibold leading-none" style={{ color: 'var(--text)' }}>{user?.firstName} {user?.lastName}</p>
              <p className="text-xs mt-0.5 capitalize" style={{ color: 'var(--text-muted)' }}>{user?.role === 'student' ? 'Employee' : user?.role}</p>
            </div>
            <svg className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl shadow-xl z-50 overflow-hidden animate-scaleIn"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', transformOrigin: 'top right' }}>
              <div className="p-4 border-b" style={{ borderColor: 'var(--border-light)' }}>
                <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{user?.firstName} {user?.lastName}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
              </div>
              <div className="p-2">
                <button onClick={() => { router.push('/profile'); setShowProfile(false); }}
                  className="w-full text-left px-3 py-2 text-sm rounded-lg transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.color = 'var(--text)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
                  👤 My Profile
                </button>
                <button onClick={() => { router.push('/settings'); setShowProfile(false); }}
                  className="w-full text-left px-3 py-2 text-sm rounded-lg transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.color = 'var(--text)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
                  ⚙️ Settings
                </button>
              </div>
              <div className="p-2 border-t" style={{ borderColor: 'var(--border-light)' }}>
                <button onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm rounded-lg font-medium transition-colors"
                  style={{ color: 'var(--primary)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,0,0,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  🚪 Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
