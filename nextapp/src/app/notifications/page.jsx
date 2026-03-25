'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';

/* Animated bell icon */
function BellGraphic({ unread }) {
  return (
    <div className="relative flex items-center justify-center w-20 h-20 flex-shrink-0">
      {/* Ripple rings */}
      {unread > 0 && <>
        <div className="absolute inset-0 rounded-full animate-ripple" style={{ background: 'rgba(255,255,255,0.15)' }} />
        <div className="absolute inset-0 rounded-full animate-ripple" style={{ background: 'rgba(255,255,255,0.1)', animationDelay: '0.7s' }} />
      </>}
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center relative z-10"
        style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
        <svg className="w-8 h-8 text-white" style={{ animation: unread > 0 ? 'waveHand 1.5s ease 0.3s 3' : 'none' }}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
        </svg>
      </div>
    </div>
  );
}

/* Notification type icon */
function NotifIcon({ isRead, type }) {
  const icons = {
    enrollment: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
      </svg>
    ),
    certificate: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
      </svg>
    ),
    default: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
      </svg>
    ),
  };
  const icon = icons[type] || icons.default;
  return (
    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200"
      style={{ background: isRead ? 'var(--bg-surface)' : 'linear-gradient(135deg, #8b0000, #c0392b)' }}>
      <span style={{ color: isRead ? 'var(--text-faint)' : 'white' }}>{icon}</span>
    </div>
  );
}

function NotificationsContent() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  useEffect(() => {
    api.get('/notifications').then(({ data }) => setNotifications(data.notifications))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch {}
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead);
    await Promise.all(unread.map(n => api.put(`/notifications/${n._id}/read`).catch(() => {})));
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const displayed = filter === 'unread' ? notifications.filter(n => !n.isRead) : notifications;

  /* Guess notification type from title */
  const getType = (n) => {
    const t = (n.title + n.message).toLowerCase();
    if (t.includes('certif')) return 'certificate';
    if (t.includes('enroll') || t.includes('course')) return 'enrollment';
    return 'default';
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-3xl mx-auto">

            {/* Hero banner */}
            <div className="rounded-2xl p-6 mb-6 relative overflow-hidden opacity-0"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b 60%, #e8a020)', animation: 'fadeInDown 0.5s ease-out forwards' }}>
              {/* Decorative shapes */}
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <div className="absolute -bottom-6 -left-6 w-28 h-28 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.05)' }} />
              <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                <defs><pattern id="notifGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5"/>
                </pattern></defs>
                <rect width="100%" height="100%" fill="url(#notifGrid)" />
              </svg>
              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <BellGraphic unread={unreadCount} />
                  <div>
                    <h1 className="text-2xl font-bold text-white">Notifications</h1>
                    <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.75)' }}>
                      {unreadCount > 0 ? `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
                    </p>
                  </div>
                </div>
                {unreadCount > 0 && (
                  <button onClick={markAllRead}
                    className="px-4 py-2 rounded-xl text-sm font-semibold transition-all flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}>
                    Mark all read
                  </button>
                )}
              </div>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1 mb-5 p-1 rounded-xl w-fit opacity-0"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', animation: 'fadeInUp 0.4s ease-out 0.1s forwards' }}>
              {[['all', 'All'], ['unread', `Unread${unreadCount > 0 ? ` (${unreadCount})` : ''}`]].map(([key, label]) => (
                <button key={key} onClick={() => setFilter(key)}
                  className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-all"
                  style={filter === key
                    ? { background: 'linear-gradient(135deg, #8b0000, #c0392b)', color: 'white', boxShadow: '0 2px 8px rgba(139,0,0,0.3)' }
                    : { color: 'var(--text-muted)' }}>
                  {label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-3">
                <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }} />
                <p className="text-sm" style={{ color: 'var(--text-faint)' }}>Loading notifications...</p>
              </div>
            ) : displayed.length === 0 ? (
              <div className="rounded-2xl p-16 text-center opacity-0"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', animation: 'fadeInUp 0.5s ease-out forwards' }}>
                <div className="text-6xl mb-4 animate-float">🔔</div>
                <p className="font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                  {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                </p>
                <p className="text-sm" style={{ color: 'var(--text-faint)' }}>
                  {filter === 'unread' ? 'You\'re all caught up!' : 'We\'ll notify you when something important happens'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {displayed.map((n, index) => (
                  <div key={n._id}
                    className="rounded-2xl p-5 cursor-pointer opacity-0 group"
                    style={{
                      background: !n.isRead ? 'rgba(139,0,0,0.04)' : 'var(--bg-card)',
                      border: `1px solid ${!n.isRead ? 'rgba(139,0,0,0.18)' : 'var(--border)'}`,
                      boxShadow: !n.isRead ? '0 2px 12px rgba(139,0,0,0.08)' : '0 1px 4px var(--shadow-card)',
                      transition: 'transform 0.2s, box-shadow 0.2s, background 0.2s',
                      animation: `fadeInUp 0.4s ease-out ${index * 0.06}s forwards`,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(139,0,0,0.12)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = !n.isRead ? '0 2px 12px rgba(139,0,0,0.08)' : '0 1px 4px var(--shadow-card)'; }}
                    onClick={() => !n.isRead && markAsRead(n._id)}>
                    <div className="flex items-start gap-4">
                      <NotifIcon isRead={n.isRead} type={getType(n)} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{n.title}</h3>
                          {!n.isRead && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                              style={{ background: 'rgba(139,0,0,0.1)', color: '#c0392b' }}>New</span>
                          )}
                        </div>
                        <p className="text-sm mb-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>{n.message}</p>
                        <p className="text-xs" style={{ color: 'var(--text-faint)' }}>
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {/* Unread dot */}
                      {!n.isRead && (
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5 animate-pulse"
                          style={{ background: '#8b0000' }} />
                      )}
                      {/* Read checkmark */}
                      {n.isRead && (
                        <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ background: 'rgba(39,174,96,0.1)' }}>
                          <svg className="w-3.5 h-3.5" style={{ color: '#27ae60' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/>
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  return <ProtectedRoute><NotificationsContent /></ProtectedRoute>;
}
