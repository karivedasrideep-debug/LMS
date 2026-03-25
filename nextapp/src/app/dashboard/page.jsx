'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const BTN = { background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 15px rgba(139,0,0,0.3)' };

/* ── Particle canvas background ─────────────────────────── */
function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    const N = 28;
    const particles = Array.from({ length: N }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      alpha: 0.2 + Math.random() * 0.5,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.alpha})`;
        ctx.fill();
      });
      // Draw connecting lines between close particles
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 90) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(255,255,255,${0.12 * (1 - dist / 90)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

/* ── Morphing blob decoration ───────────────────────────── */
function MorphBlob({ style }) {
  return (
    <div className="absolute pointer-events-none animate-morph-blob"
      style={{ width: 180, height: 180, background: 'rgba(255,255,255,0.07)', filter: 'blur(2px)', ...style }} />
  );
}

/* ── Decorative floating shapes for the hero area ───────── */
function FloatingShapes() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <MorphBlob style={{ top: -40, right: -40 }} />
      <MorphBlob style={{ bottom: -30, left: -30, animationDelay: '3s', width: 140, height: 140 }} />
      <div className="absolute top-6 left-1/3 w-3 h-3 rounded-full opacity-40 animate-floatC"
        style={{ background: '#e8a020', animationDelay: '0.5s' }} />
      <div className="absolute bottom-8 right-1/4 w-2 h-2 rounded-full opacity-30 animate-floatC"
        style={{ background: 'white', animationDelay: '2s' }} />
      <div className="absolute top-1/2 right-12 w-4 h-4 rounded-full opacity-20 animate-floatA"
        style={{ background: '#e8a020', animationDelay: '1s' }} />
      <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}

/* ── Mini activity bar chart ─────────────────────────────── */
function ActivityChart({ enrollments }) {
  const days = ['M','T','W','T','F','S','S'];
  const bars = days.map((d, i) => {
    const base = enrollments.length > 0 ? 20 + (enrollments.length * 7 + i * 13) % 70 : 10 + (i * 17) % 40;
    return Math.max(10, base);
  });
  const max = Math.max(...bars);
  return (
    <div className="flex items-end gap-1.5 h-12">
      {bars.map((h, i) => (
        <div key={i} className="flex flex-col items-center gap-1 flex-1">
          <div className="w-full rounded-t-sm origin-bottom"
            style={{
              height: `${(h / max) * 100}%`,
              background: i === new Date().getDay() - 1
                ? 'linear-gradient(180deg, #e8a020, #8b0000)'
                : 'linear-gradient(180deg, rgba(139,0,0,0.5), rgba(139,0,0,0.2))',
              animation: `barGrow 0.6s ease-out ${i * 0.08}s both`,
              transformOrigin: 'bottom',
            }} />
          <span className="text-xs" style={{ color: 'var(--text-faint)', fontSize: '9px' }}>{days[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Radar / spider chart ────────────────────────────────── */
function RadarChart({ enrollments }) {
  const size = 140;
  const cx = size / 2, cy = size / 2, r = 52;
  const axes = ['SAP','Cloud','ITSM','Integration','MFT'];
  const N = axes.length;

  // Score per category (0–1)
  const scores = axes.map(ax => {
    const matching = enrollments.filter(e => e.course?.category?.toLowerCase().includes(ax.toLowerCase()));
    if (matching.length === 0) return 0.15;
    const avg = matching.reduce((s, e) => s + (e.completionPercentage || 0), 0) / matching.length;
    return Math.max(0.15, avg / 100);
  });

  const point = (i, scale) => {
    const angle = (Math.PI * 2 * i) / N - Math.PI / 2;
    return { x: cx + r * scale * Math.cos(angle), y: cy + r * scale * Math.sin(angle) };
  };

  const gridLevels = [0.25, 0.5, 0.75, 1];
  const axisPoints = axes.map((_, i) => point(i, 1));
  const dataPoints = scores.map((s, i) => point(i, s));
  const polyData = dataPoints.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Grid rings */}
      {gridLevels.map(lvl => (
        <polygon key={lvl}
          points={axes.map((_, i) => { const p = point(i, lvl); return `${p.x},${p.y}`; }).join(' ')}
          fill="none" stroke="var(--border)" strokeWidth="0.8" opacity="0.6"/>
      ))}
      {/* Axis lines */}
      {axisPoints.map((p, i) => (
        <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--border)" strokeWidth="0.8" opacity="0.5"/>
      ))}
      {/* Data polygon */}
      <polygon points={polyData}
        fill="rgba(139,0,0,0.15)" stroke="#8b0000" strokeWidth="1.5" strokeLinejoin="round"/>
      {/* Data dots */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill="#8b0000"/>
      ))}
      {/* Labels */}
      {axes.map((ax, i) => {
        const p = point(i, 1.28);
        return (
          <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
            fontSize="8" fill="var(--text-faint)" fontWeight="600">{ax}</text>
        );
      })}
    </svg>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function useCountUp(target, duration = 800, trigger = true) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    if (target === 0) { setVal(0); return; }
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, trigger, duration]);
  return val;
}

function ProgressBar({ pct, delay = 0 }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), delay + 300);
    return () => clearTimeout(t);
  }, [pct, delay]);
  return (
    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface)' }}>
      <div className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${width}%`, background: 'linear-gradient(90deg, #8b0000, #e8a020)' }} />
    </div>
  );
}

/* ── 3-D tilt stat card ──────────────────────────────────── */
function StatCard({ label, value, icon, color, delay }) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);

  const count = useCountUp(value, 900, visible);

  const handleMouseMove = useCallback((e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(500px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.04)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(500px) rotateY(0deg) rotateX(0deg) scale(1)';
    setHovered(false);
  }, []);

  return (
    <div ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="tilt-card"
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${hovered ? color + '55' : 'var(--border)'}`,
        borderRadius: '1rem',
        padding: '1.25rem',
        boxShadow: hovered ? `0 16px 40px ${color}28` : '0 2px 12px var(--shadow-card)',
        opacity: visible ? 1 : 0,
        transition: `opacity 0.5s cubic-bezier(.34,1.56,.64,1) ${delay}ms,
                     box-shadow 0.25s ease, border-color 0.25s ease`,
        position: 'relative', overflow: 'hidden',
      }}>
      {/* Glow spot */}
      <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${color}22, transparent)`, opacity: hovered ? 1 : 0, transition: 'opacity 0.3s' }} />
      <div style={{
        fontSize: '1.6rem', marginBottom: '0.5rem', display: 'inline-block',
        animation: visible ? `iconBounce 0.7s ease ${delay + 400}ms both` : 'none',
        transition: 'transform 0.2s cubic-bezier(.34,1.56,.64,1)',
        transform: hovered ? 'scale(1.4)' : 'scale(1)',
      }}>{icon}</div>
      <p className="text-3xl font-bold" style={{ color, animation: visible ? `countGlow 1.5s ease ${delay + 600}ms 2` : 'none' }}>{count}</p>
      <p className="text-sm mt-0.5" style={{ color: 'var(--text-faint)' }}>{label}</p>
    </div>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [sectionsVisible, setSectionsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setHeaderVisible(true), 50);
    setTimeout(() => setSectionsVisible(true), 400);
  }, []);

  useEffect(() => {
    if (!user) return;
    api.get('/enrollments/my-enrollments')
      .then(({ data }) => setEnrollments((data.enrollments || []).filter(e => e.course)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const total = enrollments.length;
  const inProgress = enrollments.filter(e => e.status === 'active').length;
  const completed = enrollments.filter(e => e.status === 'completed').length;
  const certs = enrollments.filter(e => e.certificateIssued).length;
  const avgPct = total > 0 ? Math.round(enrollments.reduce((s, e) => s + (e.completionPercentage || 0), 0) / total) : 0;
  const continueList = enrollments.filter(e => e.status === 'active')
    .sort((a, b) => (b.completionPercentage || 0) - (a.completionPercentage || 0)).slice(0, 4);

  const card = { background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)' };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">

            {/* Hero banner */}
            <div className="relative rounded-2xl overflow-hidden p-6 md:p-8"
              style={{
                background: 'linear-gradient(135deg, #8b0000 0%, #c0392b 55%, #e8a020 100%)',
                opacity: headerVisible ? 1 : 0,
                transform: headerVisible ? 'translateY(0)' : 'translateY(-16px)',
                transition: 'opacity 0.5s ease, transform 0.5s ease',
              }}>
              <ParticleField />
              <FloatingShapes />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold">
                    <span className="shimmer-text">{getGreeting()}, {user?.firstName}</span>{' '}
                    <span style={{ display: 'inline-block', animation: 'waveHand 1.2s ease 0.4s 2' }}>👋</span>
                  </h1>
                  <p className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>Here&apos;s your learning overview for today.</p>
                </div>
                {/* Ripple avatar */}
                <div className="relative flex-shrink-0 hidden md:flex items-center justify-center w-16 h-16">
                  <div className="absolute inset-0 rounded-full animate-ripple" style={{ background: 'rgba(255,255,255,0.2)' }} />
                  <div className="absolute inset-0 rounded-full animate-ripple" style={{ background: 'rgba(255,255,255,0.15)', animationDelay: '0.8s' }} />
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg relative z-10"
                    style={{ background: 'rgba(255,255,255,0.25)', border: '2px solid rgba(255,255,255,0.4)' }}>
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Enrolled',     value: total,      icon: '📚', color: '#8b0000', delay: 100 },
                { label: 'In Progress',  value: inProgress, icon: '⚡', color: '#e8a020', delay: 200 },
                { label: 'Completed',    value: completed,  icon: '🏆', color: '#27ae60', delay: 300 },
                { label: 'Certificates', value: certs,      icon: '🎓', color: '#3498db', delay: 400 },
              ].map(s => <StatCard key={s.label} {...s} />)}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ opacity: sectionsVisible ? 1 : 0, transform: sectionsVisible ? 'translateY(0)' : 'translateY(24px)', transition: 'opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s' }}>

              {/* Continue Learning */}
              <div className="lg:col-span-2 rounded-2xl overflow-hidden" style={card}>
                <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-light)' }}>
                  <h2 className="font-bold" style={{ color: 'var(--text)' }}>Continue Learning</h2>
                  <Link href="/my-learning" className="text-sm font-semibold" style={{ color: 'var(--primary)' }}>View all →</Link>
                </div>

                {loading ? (
                  <div className="flex justify-center py-10">
                    <div className="w-7 h-7 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }} />
                  </div>
                ) : continueList.length === 0 ? (
                  <div className="p-10 text-center">
                    <div className="text-4xl mb-3 animate-bounce">📖</div>
                    <p className="font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>No courses in progress</p>
                    <p className="text-sm mb-4" style={{ color: 'var(--text-faint)' }}>Browse and enroll in a course to get started.</p>
                    <button onClick={() => router.push('/courses')} className="px-5 py-2 rounded-xl text-white text-sm font-semibold" style={BTN}>Browse Courses</button>
                  </div>
                ) : continueList.map((e, i) => (
                  <div key={e._id} className="px-6 py-4 flex items-center gap-4 cursor-pointer border-b last:border-0 group"
                    style={{ borderColor: 'var(--border-light)', transition: 'background 0.2s' }}
                    onMouseEnter={el => el.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={el => el.currentTarget.style.background = 'transparent'}
                    onClick={() => router.push(`/course/${e._id}`)}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                      style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)' }}>
                      {e.course.title?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>{e.course.title}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <ProgressBar pct={e.completionPercentage} delay={i * 100} />
                        <span className="text-xs font-bold flex-shrink-0" style={{ color: '#e8a020' }}>{e.completionPercentage}%</span>
                      </div>
                    </div>
                    <svg className="w-4 h-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ color: 'var(--primary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                ))}
              </div>

              <div className="space-y-5">
                {/* Overall Progress */}
                <div className="rounded-2xl p-5" style={card}>
                  <p className="font-bold mb-4" style={{ color: 'var(--text)' }}>Overall Progress</p>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative w-16 h-16 flex-shrink-0 animate-glow-pulse">
                      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="26" fill="none" stroke="var(--bg-surface)" strokeWidth="6" />
                        <circle cx="32" cy="32" r="26" fill="none" stroke="url(#grad)" strokeWidth="6" strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 26}`}
                          strokeDashoffset={`${2 * Math.PI * 26 * (1 - avgPct / 100)}`}
                          style={{ transition: 'stroke-dashoffset 1s ease 0.5s' }} />
                        <defs>
                          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#8b0000" /><stop offset="100%" stopColor="#e8a020" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold" style={{ color: '#8b0000' }}>{avgPct}%</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{avgPct}% complete</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-faint)' }}>{completed} of {total} courses done</p>
                    </div>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface)' }}>
                    <ProgressBar pct={avgPct} delay={200} />
                  </div>
                </div>

                {/* Weekly Activity */}
                <div className="rounded-2xl p-5" style={card}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>Weekly Activity</p>
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: 'rgba(139,0,0,0.08)', color: '#8b0000' }}>This week</span>
                  </div>
                  <ActivityChart enrollments={enrollments} />
                </div>

                {/* Motivational card */}
                <div className="rounded-2xl p-5 relative overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 20px rgba(139,0,0,0.25)' }}>
                  <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <div className="absolute -bottom-3 -left-3 w-14 h-14 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
                  <div className="relative z-10">
                    <div className="text-2xl mb-2 animate-float">🔥</div>
                    <p className="text-white font-bold text-sm mb-1">Keep it up!</p>
                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>
                      {completed > 0
                        ? `You've completed ${completed} course${completed > 1 ? 's' : ''}. Amazing work!`
                        : 'Start your first course and build momentum.'}
                    </p>
                  </div>
                </div>

                {/* Skill radar */}
                <div className="rounded-2xl p-5" style={card}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>Skill Coverage</p>
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: 'rgba(139,0,0,0.08)', color: '#8b0000' }}>by category</span>
                  </div>
                  <div className="flex justify-center">
                    <RadarChart enrollments={enrollments} />
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <ProtectedRoute><DashboardContent /></ProtectedRoute>;
}
