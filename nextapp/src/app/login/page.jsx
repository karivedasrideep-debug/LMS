'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      router.push(data.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text)' };

  return (
    <div className="min-h-screen flex page-root" style={{ background: 'var(--bg)' }}>

      {/* Left panel */}
      <div className="hidden lg:flex lg:w-2/5 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}>

        {/* Decorative background shapes */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-5 animate-floatA"
            style={{ background: 'radial-gradient(circle, #8b0000, transparent)' }} />
          <div className="absolute -bottom-12 -left-12 w-56 h-56 rounded-full opacity-5 animate-floatB"
            style={{ background: 'radial-gradient(circle, #e8a020, transparent)' }} />
          <div className="absolute top-1/3 -left-8 w-32 h-32 rounded-full opacity-4 animate-floatC"
            style={{ background: 'radial-gradient(circle, #c0392b, transparent)', animationDelay: '2s' }} />
          {/* Subtle dot grid */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="#8b0000"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
          {/* Floating accent orbs */}
          <div className="absolute top-24 right-8 w-4 h-4 rounded-full animate-floatC"
            style={{ background: 'linear-gradient(135deg, #8b0000, #e8a020)', opacity: 0.25, animationDelay: '1s' }} />
          <div className="absolute bottom-32 right-16 w-3 h-3 rounded-full animate-floatA"
            style={{ background: '#e8a020', opacity: 0.2, animationDelay: '3s' }} />
          <div className="absolute top-1/2 right-4 w-2 h-2 rounded-full animate-floatB"
            style={{ background: '#8b0000', opacity: 0.3, animationDelay: '0.5s' }} />
        </div>

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-14 h-14 relative flex-shrink-0">
            <Image src="/arohak-logo.png" alt="Arohak" fill style={{ objectFit: 'contain' }} />
          </div>
          <div>
            <h1 className="font-bold text-xl" style={{ color: 'var(--text)' }}>Arohak LMS</h1>
            <p className="text-xs font-medium" style={{ color: '#8b0000' }}>Learning Management System</p>
          </div>
        </div>

        {/* Center content */}
        <div className="relative z-10">
          <div className="w-20 h-1 rounded-full mb-6" style={{ background: 'linear-gradient(90deg, #8b0000, #e8a020)' }} />
          <h2 className="text-4xl font-bold leading-tight mb-4" style={{ color: 'var(--text)' }}>
            Welcome<br />
            <span style={{ background: 'linear-gradient(90deg, #8b0000, #e8a020)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Back
            </span>
          </h2>
          <p className="leading-relaxed mb-8" style={{ color: 'var(--text-muted)' }}>
            Continue your learning journey where you left off.
          </p>
          <div className="space-y-3">
            {['Access your enrolled courses', 'Track your progress', 'Resume where you left off', 'Download certificates'].map(f => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #8b0000, #e8a020)' }}>
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quote */}
        <div className="p-4 rounded-xl relative z-10" style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
          <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>"The expert in anything was once a beginner."</p>
          <p className="text-xs mt-2 font-semibold" style={{ color: '#e8a020' }}>— Helen Hayes</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-3/5 flex items-center justify-center p-10" style={{ background: 'var(--bg)' }}>
        <div className="w-full max-w-lg">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 relative flex-shrink-0">
              <Image src="/arohak-logo.png" alt="Arohak" fill style={{ objectFit: 'contain' }} />
            </div>
            <span className="font-bold text-xl" style={{ color: 'var(--text)' }}>Arohak LMS</span>
          </div>

          <div className="mb-6">
            <h2 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>Sign In</h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Use your <span style={{ color: '#8b0000' }}>@arohak.com</span> account
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5 text-sm"
              style={{ background: 'rgba(139,0,0,0.06)', border: '1px solid rgba(139,0,0,0.3)', color: '#8b0000' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Email Address</label>
              <input type="email" required placeholder="you@arohak.com" value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#8b0000'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>Password</label>
                <Link href="/forgot-password" className="text-xs font-semibold" style={{ color: '#8b0000' }}>
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} required placeholder="••••••••" value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-11 rounded-xl text-sm outline-none"
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#8b0000'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center" style={{ color: 'var(--text-faint)' }}>
                  {showPass
                    ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  }
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none w-fit">
              <div onClick={() => setRemember(p => !p)}
                className="w-4 h-4 rounded flex items-center justify-center transition-all flex-shrink-0"
                style={{ background: remember ? 'linear-gradient(135deg, #8b0000, #c0392b)' : 'var(--bg-card)', border: `1px solid ${remember ? '#8b0000' : 'var(--border)'}` }}>
                {remember && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </div>
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Remember Me</span>
            </label>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all duration-200 disabled:opacity-50 mt-2"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 20px rgba(139,0,0,0.3)' }}>
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Signing in...
                  </span>
                : 'Sign In'}
            </button>
          </form>

          <p className="text-center mt-5 text-sm" style={{ color: 'var(--text-muted)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-semibold" style={{ color: '#8b0000' }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
