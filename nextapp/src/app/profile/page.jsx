'use client';
import { useState, useEffect } from 'react';import { useAuth } from '@/context/AuthContext';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useRouter } from 'next/navigation';
import { createCertificate } from '@/utils/generateCertificate';

const BTN = { background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 15px rgba(139,0,0,0.3)' };
const INPUT = { background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text)' };

/* Animated SVG progress ring */
function Ring({ pct, size = 64, stroke = 6 }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);
  useEffect(() => {
    const t = setTimeout(() => setOffset(circ * (1 - pct / 100)), 400);
    return () => clearTimeout(t);
  }, [pct, circ]);
  return (
    <svg width={size} height={size} className="-rotate-90 flex-shrink-0">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1) 0.3s' }}/>
    </svg>
  );
}

function ProfileContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState([]);
  const [loadingEnroll, setLoadingEnroll] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', department: '' });
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    if (!user) return;
    setForm({ firstName: user.firstName || '', lastName: user.lastName || '', department: user.department || '' });
    api.get('/enrollments/my-enrollments')
      .then(({ data }) => setEnrollments(data.enrollments.filter(e => e.course)))
      .catch(() => {})
      .finally(() => setLoadingEnroll(false));
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true); setSaveMsg('');
    try {
      await api.put(`/users/${user._id}`, form);
      setSaveMsg('Profile updated successfully.');
      const { data } = await api.get('/auth/me');
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.reload();
    } catch (err) {
      setSaveMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally { setSaving(false); }
  };

  const displayRole = user?.role === 'student' ? 'Employee' : user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1);
  const completed   = enrollments.filter(e => e.status === 'completed');
  const certs       = enrollments.filter(e => e.certificateIssued);
  const avgPct      = enrollments.length > 0
    ? Math.round(enrollments.reduce((s, e) => s + (e.completionPercentage || 0), 0) / enrollments.length)
    : 0;

  const tabs = [
    { key: 'info',  label: 'Profile Info' },
    { key: 'stats', label: 'Learning Stats' },
    { key: 'certs', label: 'Certificates (' + certs.length + ')' },
  ];

  const card = { background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)' };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-3xl mx-auto">

            {/* Header card */}
            <div className="rounded-2xl p-6 mb-6 flex items-center gap-5 opacity-0 relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)', animation: 'fadeInDown 0.5s ease-out forwards' }}>
              {/* Decorative shapes */}
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <div className="absolute -bottom-6 -left-6 w-28 h-28 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.05)' }} />
              <div className="absolute top-4 right-1/3 w-3 h-3 rounded-full pointer-events-none animate-floatC" style={{ background: 'rgba(255,255,255,0.25)' }} />
              <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                <defs><pattern id="profGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="white"/>
                </pattern></defs>
                <rect width="100%" height="100%" fill="url(#profGrid)" />
              </svg>
              {/* Avatar with ripple */}
              <div className="relative flex-shrink-0 z-10">
                <div className="absolute inset-0 rounded-2xl animate-ripple" style={{ background: 'rgba(255,255,255,0.15)' }} />
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-2xl relative z-10"
                  style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
              </div>
              <div className="flex-1 min-w-0 z-10">
                <h1 className="text-2xl font-bold text-white">{user?.firstName} {user?.lastName}</h1>
                <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.75)' }}>
                  {displayRole} · {user?.department || 'No department'}
                </p>
                <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{user?.email}</p>
              </div>
              {/* Progress ring */}
              <div className="relative flex-shrink-0 z-10 flex flex-col items-center gap-1">
                <div className="relative">
                  <Ring pct={avgPct} size={64} stroke={6} />
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">{avgPct}%</span>
                </div>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>Progress</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 p-1 rounded-xl opacity-0"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', animation: 'fadeInUp 0.5s ease-out 0.1s forwards' }}>
              {tabs.map(t => (
                <button key={t.key} onClick={() => setActiveTab(t.key)}
                  className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={activeTab === t.key ? BTN : { color: 'var(--text-muted)' }}>
                  {t.label}
                </button>
              ))}
            </div>


            {/* Profile Info tab */}
            {activeTab === 'info' && (
              <div className="rounded-2xl overflow-hidden opacity-0" style={{ ...card, animation: 'fadeInUp 0.5s ease-out 0.15s forwards' }}>
                <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--border-light)' }}>
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>Account Information</h3>
                </div>
                <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {[['First Name','firstName'],['Last Name','lastName']].map(([label, key]) => (
                      <div key={key}>
                        <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>{label}</label>
                        <input required className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={INPUT}
                          value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                          onFocus={e => e.target.style.borderColor = '#8b0000'}
                          onBlur={e => e.target.style.borderColor = 'var(--border)'}/>
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Department</label>
                    <input className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={INPUT}
                      value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                      onFocus={e => e.target.style.borderColor = '#8b0000'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'}/>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Email</label>
                    <input disabled className="w-full px-3 py-2.5 rounded-xl text-sm"
                      style={{ ...INPUT, opacity: 0.5, cursor: 'not-allowed' }} value={user?.email || ''}/>
                  </div>
                  {saveMsg && (
                    <p className="text-sm" style={{ color: saveMsg.includes('success') ? '#27ae60' : '#c0392b' }}>{saveMsg}</p>
                  )}
                  <button type="submit" disabled={saving}
                    className="w-full py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50" style={BTN}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}

            {/* Learning Stats tab */}
            {activeTab === 'stats' && (
              <div className="space-y-5 opacity-0" style={{ animation: 'fadeInUp 0.5s ease-out 0.15s forwards' }}>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Total Enrolled', value: enrollments.length,                                              icon: '📚', color: '#8b0000' },
                    { label: 'Completed',       value: completed.length,                                               icon: '🏆', color: '#27ae60' },
                    { label: 'In Progress',     value: enrollments.filter(e => e.status === 'active').length,          icon: '⚡', color: '#e8a020' },
                    { label: 'Avg Completion',  value: avgPct + '%',                                                   icon: '📊', color: '#3498db' },
                  ].map(s => (
                    <div key={s.label} className="rounded-2xl p-5 card-hover relative overflow-hidden" style={card}>
                      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl" style={{ background: s.color }} />
                      <div className="text-2xl mb-2">{s.icon}</div>
                      <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
                      <p className="text-sm mt-0.5" style={{ color: 'var(--text-faint)' }}>{s.label}</p>
                    </div>
                  ))}
                </div>
                {loadingEnroll ? (
                  <div className="flex justify-center py-8">
                    <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin"
                      style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }}/>
                  </div>
                ) : enrollments.length > 0 && (
                  <div className="rounded-2xl overflow-hidden" style={card}>
                    <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--border-light)' }}>
                      <h3 className="font-semibold" style={{ color: 'var(--text)' }}>Course Progress</h3>
                    </div>
                    <div className="divide-y" style={{ borderColor: 'var(--border-light)' }}>
                      {enrollments.map(e => (
                        <div key={e._id} className="px-6 py-4 flex items-center gap-4">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)' }}>
                            {e.course.title?.[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>{e.course.title}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
                                <div className="h-full rounded-full"
                                  style={{ width: e.completionPercentage + '%', background: 'linear-gradient(90deg, #8b0000, #e8a020)' }}/>
                              </div>
                              <span className="text-xs font-bold flex-shrink-0" style={{ color: '#e8a020' }}>{e.completionPercentage}%</span>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0"
                            style={e.status === 'completed'
                              ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60' }
                              : { background: 'rgba(139,0,0,0.08)', color: '#8b0000' }}>
                            {e.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Certificates tab */}
            {activeTab === 'certs' && (
              <div className="opacity-0" style={{ animation: 'fadeInUp 0.5s ease-out 0.15s forwards' }}>
                {loadingEnroll ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin"
                      style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }}/>
                  </div>
                ) : certs.length === 0 ? (
                  <div className="rounded-2xl p-16 text-center" style={card}>
                    <div className="text-5xl mb-4">🎓</div>
                    <p className="font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>No certificates yet</p>
                    <p className="text-sm mb-5" style={{ color: 'var(--text-faint)' }}>
                      Complete a course and pass the quiz to earn your first certificate.
                    </p>
                    <button onClick={() => router.push('/courses')}
                      className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold" style={BTN}>
                      Browse Courses
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {certs.map(e => (
                      <div key={e._id} className="rounded-2xl p-5 flex items-center gap-4" style={card}>
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)' }}>🎓</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold" style={{ color: 'var(--text)' }}>{e.course.title}</h3>
                          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            {e.course.category} · {e.course.level}
                          </p>
                          <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>
                            Completed {e.completedAt ? new Date(e.completedAt).toLocaleDateString() : '—'} · Score: {e.bestScore}%
                          </p>
                        </div>
                        <button
                          onClick={() => createCertificate({
                            studentName: user?.firstName + ' ' + user?.lastName,
                            courseName: e.course.title,
                            score: e.bestScore,
                            completedAt: e.completedAt || new Date(),
                            department: user?.department || ''
                          })}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white flex-shrink-0"
                          style={BTN}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                          </svg>
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return <ProtectedRoute><ProfileContent /></ProtectedRoute>;
}
