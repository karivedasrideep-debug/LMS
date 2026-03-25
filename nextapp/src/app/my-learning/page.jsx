'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import Link from 'next/link';

const BTN = { background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 15px rgba(139,0,0,0.3)' };

/* Circular progress ring */
function Ring({ pct, size = 52, stroke = 5 }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);
  useEffect(() => {
    const t = setTimeout(() => setOffset(circ * (1 - pct / 100)), 300);
    return () => clearTimeout(t);
  }, [pct, circ]);
  return (
    <svg width={size} height={size} className="-rotate-90 flex-shrink-0">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg-surface)" strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke="url(#ringGrad)" strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1s ease 0.3s' }}/>
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b0000"/><stop offset="100%" stopColor="#e8a020"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function MyLearningContent() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    api.get('/enrollments/my-enrollments')
      .then(({ data }) => setEnrollments(data.enrollments.filter(e => e.course)))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const total     = enrollments.length;
  const completed = enrollments.filter(e => e.status === 'completed').length;
  const active    = enrollments.filter(e => e.status === 'active').length;
  const avgPct    = total > 0 ? Math.round(enrollments.reduce((s, e) => s + (e.completionPercentage || 0), 0) / total) : 0;

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">

            {/* Hero header */}
            <div className="rounded-2xl p-6 mb-6 relative overflow-hidden opacity-0"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b 60%, #e8a020)', animation: 'fadeInDown 0.6s ease-out forwards' }}>
              {/* Decorative shapes */}
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <div className="absolute -bottom-6 -left-6 w-28 h-28 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.05)' }} />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white">My Learning</h1>
                  <p className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>Track your progress and continue learning</p>
                </div>
                {/* Quick stats */}
                <div className="flex items-center gap-4">
                  {[
                    { label: 'Enrolled',   value: total,     icon: '📚' },
                    { label: 'Active',     value: active,    icon: '⚡' },
                    { label: 'Completed',  value: completed, icon: '🏆' },
                  ].map(s => (
                    <div key={s.label} className="text-center">
                      <div className="text-lg">{s.icon}</div>
                      <div className="text-xl font-bold text-white">{s.value}</div>
                      <div className="text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-24">
                <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }} />
              </div>
            ) : enrollments.length === 0 ? (
              <div className="rounded-2xl p-16 text-center opacity-0" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', animation: 'fadeInUp 0.6s ease-out forwards' }}>
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--bg-surface)' }}>
                  <svg className="w-10 h-10" style={{ color: '#8b0000' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <p className="mb-5" style={{ color: 'var(--text-faint)' }}>You haven&apos;t enrolled in any courses yet</p>
                <Link href="/courses" className="inline-block px-6 py-2.5 rounded-xl text-white text-sm font-semibold" style={BTN}>Browse Courses →</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {enrollments.map((enrollment, index) => (
                  <div key={enrollment._id} className="rounded-2xl p-6 card-hover opacity-0"
                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)', animation: `fadeInUp 0.5s ease-out ${index * 0.08}s forwards` }}>
                    <div className="flex items-start gap-4">
                      {/* Progress ring replaces plain avatar */}
                      <div className="relative flex-shrink-0">
                        <Ring pct={enrollment.completionPercentage} size={56} stroke={5} />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold" style={{ color: '#8b0000' }}>{enrollment.completionPercentage}%</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-1">
                          <h3 className="font-bold text-lg leading-snug" style={{ color: 'var(--text)' }}>{enrollment.course.title}</h3>
                          <span className="px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0"
                            style={enrollment.status === 'completed'
                              ? { background: 'rgba(39,174,96,0.12)', color: '#27ae60' }
                              : { background: 'rgba(139,0,0,0.1)', color: '#c0392b' }}>
                            {enrollment.status}
                          </span>
                        </div>
                        <p className="text-sm mb-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{enrollment.course.description}</p>
                        <div className="flex items-center gap-2 mb-4">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: 'rgba(139,0,0,0.1)', color: '#c0392b' }}>{enrollment.course.category}</span>
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}>{enrollment.course.level}</span>
                        </div>
                        <button onClick={() => router.push(`/course/${enrollment._id}`)}
                          className="px-5 py-2 rounded-xl text-sm font-semibold text-white btn-press"
                          style={BTN}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(139,0,0,0.4)'; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = BTN.boxShadow; }}>
                          {enrollment.status === 'completed' ? 'Review Course →' : 'Continue Learning →'}
                        </button>
                      </div>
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

export default function MyLearningPage() {
  return <ProtectedRoute><MyLearningContent /></ProtectedRoute>;
}
