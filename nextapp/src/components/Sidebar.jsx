'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useSidebar } from '@/context/SidebarContext';

const DashIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const CourseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const LearnIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const AdminIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const BASE_MENU = [
  { path: '/dashboard',   label: 'Dashboard',  Icon: DashIcon   },
  { path: '/courses',     label: 'Courses',    Icon: CourseIcon },
  { path: '/my-learning', label: 'My Learning', Icon: LearnIcon  },
];

const ADMIN_ITEM = { path: '/admin', label: 'Admin Panel', Icon: AdminIcon };

export default function Sidebar() {
  const { user } = useAuth();
  const { collapsed, setCollapsed } = useSidebar();
  const pathname = usePathname();
  const items = user?.role === 'admin' ? [...BASE_MENU, ADMIN_ITEM] : BASE_MENU;
  const w = collapsed ? '68px' : '240px';

  return (
    <>
      {/* Fixed sidebar */}
      <div
        className="fixed top-0 left-0 h-screen z-40 flex flex-col overflow-hidden"
        style={{ width: w, background: 'var(--bg-card)', borderRight: '1px solid var(--border)', boxShadow: '2px 0 12px var(--shadow)', transition: 'width 0.3s, background 0.3s, border-color 0.3s' }}
      >
        {/* Subtle dot pattern */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.025]" xmlns="http://www.w3.org/2000/svg">
          <defs><pattern id="sidebarDots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="#8b0000"/>
          </pattern></defs>
          <rect width="100%" height="100%" fill="url(#sidebarDots)" />
        </svg>
        {/* Decorative gradient orb bottom */}
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full pointer-events-none animate-floatB"
          style={{ background: 'radial-gradient(circle, rgba(139,0,0,0.08), transparent)', animationDelay: '2s' }} />

        {/* Logo */}
        <div className={`flex items-center h-24 border-b flex-shrink-0 ${collapsed ? 'justify-center px-2' : 'px-4'}`}
          style={{ borderColor: 'var(--border)' }}>
          {collapsed ? (
            <div className="w-11 h-11 relative">
              <Image src="/arohak-logo.png" alt="Arohak" fill style={{ objectFit: 'contain' }} />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 relative flex-shrink-0">
                <Image src="/arohak-logo.png" alt="Arohak" fill style={{ objectFit: 'contain' }} />
              </div>
              <div>
                <h2 className="font-bold text-xl leading-none" style={{ color: '#8b0000' }}>AROHAK</h2>
                <p className="text-sm mt-1 font-semibold" style={{ color: '#e8a020' }}>LMS</p>
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className={`flex-1 py-4 space-y-1 overflow-y-auto ${collapsed ? 'px-2' : 'px-3'}`}>
          {!collapsed && (
            <p className="text-xs font-semibold uppercase tracking-widest px-3 mb-3" style={{ color: 'var(--text-faint)' }}>Menu</p>
          )}
          {items.map(({ path, label, Icon }, idx) => {
            const isActive = pathname === path;
            return (
              <Link
                key={path}
                href={path}
                title={collapsed ? label : undefined}
                className={`nav-item flex items-center gap-3 rounded-xl ${collapsed ? 'px-2 py-2.5 justify-center' : 'px-3 py-2.5'} relative overflow-hidden`}
                style={{
                  ...(isActive
                    ? { background: 'linear-gradient(135deg, rgba(139,0,0,0.12), rgba(192,57,43,0.06))', border: '1px solid rgba(139,0,0,0.22)', color: 'var(--primary)' }
                    : { border: '1px solid transparent', color: 'var(--text-faint)' }),
                  animation: `slideInLeft 0.3s ease-out ${idx * 0.05}s both`,
                }}
              >
                {isActive && !collapsed && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
                    style={{ background: 'linear-gradient(180deg, #8b0000, #e8a020)' }} />
                )}
                <span className="flex-shrink-0" style={{ transition: 'transform 0.2s' }}><Icon /></span>
                {!collapsed && <span className="text-sm font-medium">{label}</span>}
                {!collapsed && isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full animate-pulse-ring" style={{ background: '#e8a020' }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="relative border-t flex-shrink-0" style={{ borderColor: 'var(--border)' }}>
          {!collapsed && (
            <svg viewBox="0 0 240 20" className="w-full" style={{ marginBottom: '-1px', opacity: 0.06 }} xmlns="http://www.w3.org/2000/svg">
              <path d="M0 10 Q30 0 60 10 Q90 20 120 10 Q150 0 180 10 Q210 20 240 10 L240 20 L0 20 Z" fill="#8b0000"/>
            </svg>
          )}
          <div className="p-3">
            {!collapsed && <p className="text-xs text-center" style={{ color: 'var(--text-faint)' }}>© 2025 Arohak LMS</p>}
          </div>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand' : 'Collapse'}
          className="absolute top-8 -right-3 z-50 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--primary)', color: 'var(--primary)', boxShadow: '0 2px 6px var(--shadow)' }}
        >
          <svg className={`w-3 h-3 transition-transform duration-300 ${collapsed ? '' : 'rotate-180'}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Spacer so content doesn't go under the fixed sidebar */}
      <div className="flex-shrink-0 transition-all duration-300" style={{ width: w }} aria-hidden="true" />
    </>
  );
}
