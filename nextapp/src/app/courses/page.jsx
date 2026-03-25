'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';

/* -- Brand constants --------------------------------------- */
const CRIMSON = '#8b0000';
const GOLD    = '#e8a020';
const BTN     = { background: `linear-gradient(135deg, ${CRIMSON}, #c0392b)`, boxShadow: '0 4px 18px rgba(139,0,0,0.35)' };

/* -- Per-category thumbnail config ------------------------- */
const CATEGORY_THUMB = {
  'MFT':         { bg: 'linear-gradient(135deg,#0a2a5e,#1565c0)', icon: 'mft'        },
  'Integration': { bg: 'linear-gradient(135deg,#e8f4fd,#bbdefb)', icon: 'webmethods' },
  'SAP':         { bg: 'linear-gradient(135deg,#1a6b3c,#2e7d32)', icon: 'sap'        },
  'ITSM':        { bg: 'linear-gradient(135deg,#1a1a2e,#16213e)', icon: 'servicenow' },
  'Cloud':       { bg: 'linear-gradient(135deg,#e3f2fd,#bbdefb)', icon: 'cloud'      },
};

function getThumbConfig(course, index) {
  // Match by title keywords first for precise branding
  const t = course.title?.toLowerCase() || '';
  if (t.includes('ui5') || t.includes('fiori'))    return { bg: 'linear-gradient(135deg,#e65100,#f57c00)', icon: 'fiori' };
  if (t.includes('workflow'))                       return { bg: 'linear-gradient(135deg,#e8f5e9,#c8e6c9)', icon: 'sapwf' };
  if (t.includes('btp') || t.includes('capm'))     return { bg: 'linear-gradient(135deg,#0d47a1,#1976d2)', icon: 'btp'   };
  if (t.includes('servicenow'))                     return { bg: 'linear-gradient(135deg,#1a1a2e,#16213e)', icon: 'servicenow' };
  if (t.includes('multi-cloud') || t.includes('aws') || t.includes('azure')) return { bg: 'linear-gradient(135deg,#e3f2fd,#90caf9)', icon: 'cloud' };
  if (t.includes('webmethods'))                     return { bg: 'linear-gradient(135deg,#f5f5f5,#e0e0e0)', icon: 'webmethods' };
  if (t.includes('mft'))                            return { bg: 'linear-gradient(135deg,#0a2a5e,#1565c0)', icon: 'mft' };
  // Fallback by category
  return CATEGORY_THUMB[course.category] || { bg: 'linear-gradient(135deg,#8b0000,#c0392b)', icon: 'sap' };
}

/* -- Course-specific thumbnail icons ----------------------- */
const ThumbIcon = ({ type }) => {
  // MFT: computer with file transfer arrows
  if (type === 'mft') return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-white font-black text-lg leading-none" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>Managed File</div>
      <div className="text-white font-black text-lg leading-none" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>Transfer (MFT)</div>
      <svg width="48" height="32" viewBox="0 0 48 32" fill="none" className="mt-1 opacity-90">
        <rect x="2" y="4" width="18" height="14" rx="2" fill="white" opacity=".3"/>
        <rect x="28" y="4" width="18" height="14" rx="2" fill="white" opacity=".3"/>
        <path d="M20 10h3l-2-3m2 3l-2 3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M28 10h-3l2-3m-2 3l2 3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        <rect x="22" y="8" width="4" height="4" rx="1" fill="#ef5350" opacity=".9"/>
      </svg>
    </div>
  );
  // webMethods: colorful bubble diagram
  if (type === 'webmethods') return (
    <div className="flex flex-col items-center gap-2">
      <div className="font-black text-2xl" style={{ color: '#1565c0' }}>web</div>
      <div className="font-black text-xl" style={{ color: '#1565c0' }}>Methods</div>
      <svg width="56" height="28" viewBox="0 0 56 28" fill="none">
        <circle cx="28" cy="14" r="8" fill="#1565c0" opacity=".8"/>
        <circle cx="10" cy="8"  r="5" fill="#42a5f5" opacity=".7"/>
        <circle cx="46" cy="8"  r="5" fill="#ef5350" opacity=".7"/>
        <circle cx="10" cy="20" r="4" fill="#66bb6a" opacity=".7"/>
        <circle cx="46" cy="20" r="4" fill="#ffa726" opacity=".7"/>
        <line x1="18" y1="11" x2="22" y2="12" stroke="#1565c0" strokeWidth="1.5"/>
        <line x1="38" y1="11" x2="34" y2="12" stroke="#1565c0" strokeWidth="1.5"/>
      </svg>
    </div>
  );
  // UI5/Fiori: orange device mockup
  if (type === 'fiori') return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-white font-black text-2xl" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>UI5 / Fiori</div>
      <svg width="56" height="36" viewBox="0 0 56 36" fill="none">
        <rect x="4" y="4" width="30" height="22" rx="2" fill="white" opacity=".25"/>
        <rect x="6" y="6" width="26" height="16" rx="1" fill="white" opacity=".15"/>
        <rect x="38" y="8" width="14" height="22" rx="2" fill="white" opacity=".25"/>
        <rect x="8" y="8" width="8" height="5" rx="1" fill="white" opacity=".5"/>
        <rect x="18" y="8" width="12" height="5" rx="1" fill="white" opacity=".5"/>
        <rect x="8" y="15" width="22" height="3" rx="1" fill="white" opacity=".3"/>
      </svg>
    </div>
  );
  // SAP Workflow: clean SAP style
  if (type === 'sapwf') return (
    <div className="flex flex-col items-center gap-2">
      <div className="font-black text-2xl" style={{ color: '#1b5e20' }}>SAP</div>
      <div className="font-bold text-base" style={{ color: '#2e7d32' }}>Workflow</div>
      <svg width="56" height="24" viewBox="0 0 56 24" fill="none">
        <circle cx="8"  cy="12" r="5" fill="#4caf50" opacity=".8"/>
        <circle cx="28" cy="12" r="5" fill="#2e7d32" opacity=".9"/>
        <circle cx="48" cy="12" r="5" fill="#1b5e20" opacity=".8"/>
        <line x1="13" y1="12" x2="23" y2="12" stroke="#4caf50" strokeWidth="2"/>
        <line x1="33" y1="12" x2="43" y2="12" stroke="#2e7d32" strokeWidth="2"/>
      </svg>
    </div>
  );
  // SAP BTP CAPM
  if (type === 'btp') return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-white font-black text-xl" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>SAP BTP</div>
      <div className="text-white font-bold text-base opacity-90">CAPM</div>
      <svg width="48" height="28" viewBox="0 0 48 28" fill="none">
        <path d="M24 4C14 4 6 10 6 18c0 4 2 7 6 9h24c4-2 6-5 6-9 0-8-8-14-18-14z" fill="white" opacity=".2"/>
        <path d="M24 8C16 8 10 12 10 18h28c0-6-6-10-14-10z" fill="white" opacity=".3"/>
        <circle cx="24" cy="18" r="4" fill="white" opacity=".8"/>
      </svg>
    </div>
  );
  // ServiceNow
  if (type === 'servicenow') return (
    <div className="flex flex-col items-center gap-2">
      <div className="font-black text-2xl text-white" style={{ letterSpacing: '-0.5px' }}>service</div>
      <div className="font-black text-2xl text-white" style={{ letterSpacing: '-0.5px' }}>now.</div>
    </div>
  );
  // Multi-cloud: 3 cloud logos
  if (type === 'cloud') return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-3">
        <div className="px-2 py-1 rounded text-xs font-bold" style={{ background: '#ff9900', color: 'white' }}>AWS</div>
        <div className="px-2 py-1 rounded text-xs font-bold" style={{ background: '#0078d4', color: 'white' }}>Azure</div>
        <div className="px-2 py-1 rounded text-xs font-bold" style={{ background: '#4285f4', color: 'white' }}>GCP</div>
      </div>
      <svg width="48" height="28" viewBox="0 0 48 28" fill="none">
        <path d="M8 20c0-4 3-7 7-7a7 7 0 0114 0 5 5 0 010 10H8z" fill="white" opacity=".5"/>
        <path d="M20 18c0-3 2-5 5-5a5 5 0 0110 0 4 4 0 010 8H20z" fill="white" opacity=".4"/>
      </svg>
    </div>
  );
  // Default SAP
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="font-black text-3xl" style={{ color: '#1b5e20' }}>SAP</div>
    </div>
  );
};

/* -- Star rating display ----------------------------------- */
const Stars = ({ rating = 4.5 }) => (
  <div className="flex items-center gap-0.5">
    {[1,2,3,4,5].map(i => (
      <svg key={i} className="w-3.5 h-3.5" viewBox="0 0 20 20" fill={i <= Math.floor(rating) ? GOLD : i - 0.5 <= rating ? 'url(#half)' : '#e2e2e2'}>
        <defs><linearGradient id="half"><stop offset="50%" stopColor={GOLD}/><stop offset="50%" stopColor="#e2e2e2"/></linearGradient></defs>
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
    ))}
    <span className="text-xs ml-1 font-semibold" style={{ color: 'var(--text-muted)' }}>{rating.toFixed(1)}</span>
  </div>
);

/* -- Level badge ------------------------------------------- */
const LevelBadge = ({ level }) => {
  const map = { beginner: ['#27ae60','#e8f8f0'], intermediate: ['#e8a020','#fff8ec'], advanced: ['#8b0000','#fdf0f0'] };
  const [color, bg] = map[level?.toLowerCase()] || ['#888','#f4f4f5'];
  return <span className="px-2 py-0.5 rounded-full text-xs font-semibold capitalize" style={{ color, background: bg }}>{level}</span>;
};

/* -- Duration display -------------------------------------- */
const Duration = ({ d }) => d ? (
  <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-faint)' }}>
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2"/><path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/></svg>
    {d}
  </span>
) : null;

/* -- Course card ------------------------------------------- */
function CourseCard({ course, index, isEnrolled, enrolling, onEnroll, onPreview }) {
  const cfg = getThumbConfig(course, index);
  const rating = 3.5 + (index % 5) * 0.3;
  const students = 120 + index * 47;
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-5px)`;
    ref.current.style.boxShadow = `${-x * 12}px ${-y * 12}px 32px rgba(139,0,0,0.18)`;
    ref.current.style.borderColor = CRIMSON;
  };
  const handleMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(700px) rotateY(0deg) rotateX(0deg) translateY(0)';
    ref.current.style.boxShadow = '0 2px 16px var(--shadow)';
    ref.current.style.borderColor = '#e8e8e8';
  };

  return (
    <div ref={ref}
      className="rounded-2xl overflow-hidden flex flex-col opacity-0 group cursor-pointer tilt-card"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid #e8e8e8',
        boxShadow: '0 2px 16px var(--shadow)',
        animation: `fadeInUp 0.5s ease-out ${Math.min(index * 0.06, 0.5)}s forwards`,
        transformStyle: 'preserve-3d',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Thumbnail */}
      <div className="relative h-44 flex items-center justify-center overflow-hidden" style={{ background: cfg.bg }}>
        {/* Decorative circles */}
        <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
        {/* Category label top-left */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold text-white" style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}>
          {course.category || 'General'}
        </div>
        {/* Enrolled badge */}
        {isEnrolled && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-white" style={{ background: 'rgba(39,174,96,0.85)' }}>
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>
            Enrolled
          </div>
        )}
        {/* Icon */}
        <ThumbIcon type={cfg.icon} />
        {/* Hover overlay with preview button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: 'rgba(0,0,0,0.45)' }}>
          <button onClick={() => onPreview(course)} className="px-5 py-2 rounded-xl text-sm font-bold text-white border-2 border-white hover:bg-white transition-colors" style={{ color: 'white' }}
            onMouseEnter={e => { e.currentTarget.style.color = CRIMSON; e.currentTarget.style.background = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'white'; e.currentTarget.style.background = 'transparent'; }}>
            Preview
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-sm leading-snug mb-1 line-clamp-2" style={{ color: 'var(--text)', minHeight: '2.5rem' }}>{course.title}</h3>
        <p className="text-xs mb-2 line-clamp-1" style={{ color: 'var(--text-faint)' }}>
          by <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>{course.instructor || 'Arohak Expert'}</span>
        </p>
        <div className="flex items-center gap-2 mb-2">
          <Stars rating={rating} />
          <span className="text-xs" style={{ color: 'var(--text-faint)' }}>({students.toLocaleString()})</span>
        </div>
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <LevelBadge level={course.level} />
          <Duration d={course.duration} />
        </div>
        <p className="text-xs mb-4 line-clamp-2 flex-1" style={{ color: 'var(--text-faint)' }}>{course.description}</p>
        <button
          onClick={() => !isEnrolled && onEnroll(course._id)}
          disabled={enrolling === course._id || isEnrolled}
          className="w-full py-2.5 rounded-xl text-sm font-bold transition-all duration-200 disabled:opacity-70"
          style={isEnrolled
            ? { background: 'rgba(39,174,96,0.08)', color: '#27ae60', border: '1px solid rgba(39,174,96,0.35)' }
            : BTN}>
          {enrolling === course._id
            ? <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>Enrolling...</span>
            : isEnrolled ? '\u2713 Enrolled' : 'Enroll Now'}
        </button>
      </div>
    </div>
  );
}

/* -- Preview modal ----------------------------------------- */
function PreviewModal({ course, index, isEnrolled, enrolling, onEnroll, onClose }) {
  if (!course) return null;
  const cfg = getThumbConfig(course, index);
  const rating = 3.5 + (index % 5) * 0.3;
  const students = 120 + index * 47;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }} onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl animate-fadeIn" style={{ background: 'var(--bg-card)' }} onClick={e => e.stopPropagation()}>
        <div className="h-48 flex items-center justify-center relative" style={{ background: cfg.bg }}>
          <ThumbIcon type={cfg.icon} />
          <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)', color: 'white' }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold text-white" style={{ background: 'rgba(0,0,0,0.35)' }}>{course.category}</div>
        </div>
        <div className="p-6">
          <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text)' }}>{course.title}</h2>
          <p className="text-sm mb-3" style={{ color: 'var(--text-muted)' }}>by <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>{course.instructor || 'Arohak Expert'}</span></p>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <Stars rating={rating} />
            <span className="text-xs" style={{ color: 'var(--text-faint)' }}>({students.toLocaleString()} students)</span>
            <LevelBadge level={course.level} />
            <Duration d={course.duration} />
          </div>
          <p className="text-sm mb-5" style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{course.description || 'No description available.'}</p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[['Category', course.category], ['Level', course.level], ['Duration', course.duration || 'Self-paced'], ['Price', course.price === 0 ? 'Free' : `$${course.price}`]].map(([l,v]) => (
              <div key={l} className="rounded-xl p-3" style={{ background: 'var(--bg-hover)', border: '1px solid #f0f0f0' }}>
                <p className="text-xs" style={{ color: 'var(--text-faint)' }}>{l}</p>
                <p className="text-sm font-semibold mt-0.5 capitalize" style={{ color: 'var(--text)' }}>{v || '\u2014'}</p>
              </div>
            ))}
          </div>
          <button onClick={() => { onEnroll(course._id); onClose(); }} disabled={enrolling === course._id || isEnrolled}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-70"
            style={isEnrolled ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60', border: '1px solid rgba(39,174,96,0.3)' } : BTN}>
            {isEnrolled ? '\u2713 Already Enrolled' : 'Enroll in this Course'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -- Main page --------------------------------------------- */
const SORTS  = [
  { label: 'Newest',    key: 'newest'  },
  { label: 'A \u2013 Z', key: 'az'    },
];

function CoursesContent() {
  const [courses,   setCourses]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [enrolled,  setEnrolled]  = useState({});
  const [search,    setSearch]    = useState('');
  const [sort,      setSort]      = useState('newest');
  const [preview,   setPreview]   = useState(null);
  const [view,      setView]      = useState('grid'); // 'grid' | 'list'

  useEffect(() => {
    api.get('/courses')
      .then(({ data }) => setCourses(data.courses))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleEnroll = async (courseId) => {
    if (enrolled[courseId]) return;
    setEnrolling(courseId);
    try {
      await api.post('/enrollments', { courseId });
      setEnrolled(prev => ({ ...prev, [courseId]: true }));
    } catch (err) {
      alert(err.response?.data?.message || 'Enrollment failed');
    } finally { setEnrolling(null); }
  };

  const filtered = useMemo(() => {
    let list = courses.filter(c => {
      const q = search.toLowerCase();
      return !q || c.title.toLowerCase().includes(q) || c.category?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q);
    });
    if (sort === 'az') list = [...list].sort((a,b) => a.title.localeCompare(b.title));
    return list;
  }, [courses, search, sort]);

  const categories = useMemo(() => ['All', ...new Set(courses.map(c => c.category).filter(Boolean))], [courses]);
  const [activeCat, setActiveCat] = useState('All');
  const displayed = activeCat === 'All' ? filtered : filtered.filter(c => c.category === activeCat);

  const previewIndex = preview ? courses.findIndex(c => c._id === preview._id) : 0;

  return (
    <div className="flex h-screen overflow-hidden page-root" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">

            {/* -- Hero header -- */}
            <div className="rounded-2xl p-8 mb-8 relative overflow-hidden opacity-0" style={{ background: `linear-gradient(135deg, ${CRIMSON} 0%, #c0392b 50%, #e8a020 100%)`, animation: 'fadeInDown 0.6s ease-out forwards' }}>
              <div className="absolute inset-0 pointer-events-none">
                {/* Morphing blobs */}
                <div className="absolute -top-12 -right-12 w-56 h-56 animate-morph-blob"
                  style={{ background: 'rgba(255,255,255,0.07)', filter: 'blur(2px)' }}/>
                <div className="absolute -bottom-10 -left-10 w-44 h-44 animate-morph-blob"
                  style={{ background: 'rgba(255,255,255,0.05)', filter: 'blur(2px)', animationDelay: '4s' }}/>
                {/* Floating category orbs */}
                {['SAP','Cloud','ITSM','MFT'].map((cat, i) => (
                  <div key={cat} className="absolute px-2.5 py-1 rounded-full text-xs font-bold text-white animate-floatC"
                    style={{
                      background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      top: `${15 + i * 18}%`, right: `${8 + (i % 2) * 12}%`,
                      animationDelay: `${i * 0.7}s`, animationDuration: `${4 + i}s`,
                    }}>{cat}</div>
                ))}
                {/* Particle dots */}
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="absolute rounded-full animate-floatA"
                    style={{
                      width: 3 + (i % 3), height: 3 + (i % 3),
                      background: 'rgba(255,255,255,0.35)',
                      top: `${10 + (i * 37) % 80}%`, left: `${5 + (i * 23) % 60}%`,
                      animationDelay: `${i * 0.4}s`, animationDuration: `${5 + i % 4}s`,
                    }}/>
                ))}
              </div>
              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold mb-1 shimmer-text">Explore Courses</h1>
                  <p className="text-white opacity-80 text-sm">Discover {courses.length} professional training programs</p>
                  <div className="flex items-center gap-4 mt-3">
                    {[['📚', `${courses.length} Courses`], ['🏆', 'Certificates']].map(([icon, label]) => (
                      <div key={label} className="flex items-center gap-1.5 text-white text-xs opacity-90">
                        <span>{icon}</span><span className="font-medium">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Search bar */}
                <div className="relative w-full md:w-80">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  </div>
                  <input type="text" placeholder="Search courses, topics..." value={search} onChange={e => setSearch(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl text-sm outline-none placeholder-white"
                    style={{ background: 'rgba(255,255,255,0.25)', border: '2px solid rgba(255,255,255,0.6)', color: 'white', backdropFilter: 'blur(8px)', fontWeight: 500 }}
                    onFocus={e => { e.target.style.background = 'rgba(255,255,255,0.35)'; e.target.style.borderColor = 'white'; }}
                    onBlur={e => { e.target.style.background = 'rgba(255,255,255,0.25)'; e.target.style.borderColor = 'rgba(255,255,255,0.6)'; }}/>
                </div>
              </div>
            </div>

            {/* -- Category pills -- */}
            <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1 opacity-0" style={{ animation: 'fadeInDown 0.5s ease-out 0.1s forwards' }}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setActiveCat(cat)}
                  className="px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all"
                  style={activeCat === cat
                    ? { background: CRIMSON, color: 'white', boxShadow: '0 4px 12px rgba(139,0,0,0.3)' }
                    : { background: 'var(--bg-card)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                  {cat}
                </button>
              ))}
            </div>

            {/* -- Filters bar -- */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 opacity-0" style={{ animation: 'fadeInDown 0.5s ease-out 0.15s forwards' }}>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>Sort:</span>
                  <select value={sort} onChange={e => setSort(e.target.value)}
                    className="text-xs rounded-lg px-3 py-1.5 outline-none"
                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                    {SORTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
                {/* Grid / List toggle */}
                <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                  {[['grid','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'], ['list','M4 6h16M4 12h16M4 18h16']].map(([v, path]) => (
                    <button key={v} onClick={() => setView(v)}
                      className="p-2 transition-colors"
                      style={{ background: view === v ? CRIMSON : '#fff', color: view === v ? 'white' : '#aaa' }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path}/></svg>
                    </button>
                  ))}
                </div>
                <span className="text-xs" style={{ color: 'var(--text-faint)' }}>{displayed.length} course{displayed.length !== 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* -- Content -- */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-14 h-14 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: CRIMSON }}/>
                <p className="text-sm" style={{ color: 'var(--text-faint)' }}>Loading courses...</p>
              </div>
            ) : displayed.length === 0 ? (
              <div className="rounded-2xl p-16 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--bg)' }}>
                  <svg className="w-10 h-10" style={{ color: CRIMSON }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                </div>
                <p className="font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>No courses found</p>
                <p className="text-sm mb-4" style={{ color: 'var(--text-faint)' }}>Try adjusting your search or filters</p>
                <button onClick={() => { setSearch(''); setActiveCat('All'); }}
                  className="px-5 py-2 rounded-xl text-white text-sm font-semibold" style={BTN}>Clear Filters</button>
              </div>
            ) : view === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {displayed.map((course, i) => (
                  <CourseCard key={course._id} course={course} index={courses.indexOf(course)} isEnrolled={!!enrolled[course._id]}
                    enrolling={enrolling} onEnroll={handleEnroll} onPreview={setPreview}/>
                ))}
              </div>
            ) : (
              /* List view */
              <div className="space-y-3">
                {displayed.map((course, i) => {
                  const cfg = getThumbConfig(course, courses.indexOf(course));
                  const rating = 3.5 + (courses.indexOf(course) % 5) * 0.3;
                  const isEnrolled = !!enrolled[course._id];
                  return (
                    <div key={course._id} className="rounded-2xl overflow-hidden flex items-stretch opacity-0"
                      style={{ background: 'var(--bg-card)', border: '1px solid #e8e8e8', boxShadow: '0 2px 12px var(--shadow-card)', animation: `fadeInUp 0.4s ease-out ${i * 0.05}s forwards`, transition: 'border-color 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = CRIMSON}
                      onMouseLeave={e => e.currentTarget.style.borderColor = '#e8e8e8'}>
                      <div className="w-32 flex-shrink-0 flex items-center justify-center" style={{ background: cfg.bg }}>
                        <ThumbIcon type={cfg.icon} />
                      </div>
                      <div className="flex-1 p-4 flex items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>{course.title}</h3>
                            {isEnrolled && <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: 'rgba(39,174,96,0.1)', color: '#27ae60' }}>\u2713 Enrolled</span>}
                          </div>
                          <p className="text-xs mb-2" style={{ color: 'var(--text-faint)' }}>by <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>{course.instructor || 'Arohak Expert'}</span></p>
                          <p className="text-xs line-clamp-1 mb-2" style={{ color: 'var(--text-faint)' }}>{course.description}</p>
                          <div className="flex items-center gap-3 flex-wrap">
                            <Stars rating={rating}/>
                            <LevelBadge level={course.level}/>
                            <Duration d={course.duration}/>
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: 'rgba(139,0,0,0.07)', color: CRIMSON }}>{course.category}</span>
                          </div>
                        </div>
                        <div className="flex-shrink-0 flex flex-col gap-2">
                          <button onClick={() => setPreview(course)} className="px-4 py-2 rounded-xl text-xs font-semibold" style={{ border: `1px solid ${CRIMSON}`, color: CRIMSON }}>Preview</button>
                          <button onClick={() => !isEnrolled && handleEnroll(course._id)} disabled={enrolling === course._id || isEnrolled}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-70"
                            style={isEnrolled ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60', border: '1px solid rgba(39,174,96,0.3)' } : BTN}>
                            {enrolling === course._id ? 'Enrolling...' : isEnrolled ? '\u2713 Enrolled' : 'Enroll'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* -- Explore more CTA -- */}
            {!loading && displayed.length > 0 && (
              <div className="mt-10 text-center opacity-0" style={{ animation: 'fadeInUp 0.6s ease-out 0.4s forwards' }}>
                <div className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)' }}>
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Showing {displayed.length} of {courses.length} courses</span>
                  <div className="w-px h-4" style={{ background: '#e2e2e2' }}/>
                  <button onClick={() => { setSearch(''); setActiveCat('All'); }}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-white"
                    style={BTN}>
                    Explore All Courses
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Preview modal */}
      <PreviewModal course={preview} index={previewIndex} isEnrolled={preview ? !!enrolled[preview._id] : false}
        enrolling={enrolling} onEnroll={handleEnroll} onClose={() => setPreview(null)}/>
    </div>
  );
}

export default function CoursesPage() {
  return <ProtectedRoute><CoursesContent /></ProtectedRoute>;
}
