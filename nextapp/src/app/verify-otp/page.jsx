'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/axios';

function VerifyOTPContent() {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed');
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    setResending(true); setError('');
    try {
      const { data } = await api.post('/auth/resend-otp', { email });
      setResent(true);
      if (data.otp) alert(`Dev Mode: Your OTP is ${data.otp}`);
      setTimeout(() => setResent(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally { setResending(false); }
  };

  return (
    <div className="min-h-screen flex page-root" style={{ background: 'var(--bg)' }}>
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden" style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #8b0000, transparent)', transform: 'translate(-30%, -30%)' }} />
        </div>
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-14 h-14 relative flex-shrink-0">
            <Image src="/arohak-logo.png" alt="Arohak" fill style={{ objectFit: 'contain' }} />
          </div>
          <div>
            <h1 className="font-bold text-xl" style={{ color: 'var(--text)' }}>Arohak LMS</h1>
            <p className="text-xs font-medium" style={{ color: '#8b0000' }}>Learning Management System</p>
          </div>
        </div>
        <div className="relative z-10">
          <div className="w-20 h-1 rounded-full mb-6" style={{ background: 'linear-gradient(90deg, #8b0000, #e8a020)' }} />
          <h2 className="text-4xl font-bold leading-tight mb-4" style={{ color: 'var(--text)' }}>
            Check Your<br />
            <span style={{ background: 'linear-gradient(90deg, #8b0000, #e8a020)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Email</span>
          </h2>
          <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>We&apos;ve sent a 6-digit verification code to your email address.</p>
        </div>
        <div className="relative z-10 flex gap-8">
          {[['🔒', 'Secure'], ['⚡', 'Fast'], ['✓', 'Simple']].map(([icon, label]) => (
            <div key={label}><p className="text-2xl">{icon}</p><p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{label}</p></div>
          ))}
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8" style={{ background: 'var(--bg)' }}>
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>Verify Email</h2>
            <p className="mt-2" style={{ color: 'var(--text-muted)' }}>Enter the 6-digit code sent to</p>
            <p className="font-semibold text-sm mt-0.5" style={{ color: '#8b0000' }}>{email}</p>
          </div>

          {error && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6 text-sm" style={{ background: 'rgba(139,0,0,0.06)', border: '1px solid rgba(139,0,0,0.3)', color: '#8b0000' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {error}
            </div>
          )}
          {resent && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6 text-sm" style={{ background: 'rgba(39,174,96,0.08)', border: '1px solid rgba(39,174,96,0.3)', color: '#27ae60' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              OTP resent successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>Verification Code</label>
              <input type="text" required maxLength="6" pattern="[0-9]{6}" placeholder="000000"
                className="w-full px-4 py-4 rounded-xl outline-none text-center text-3xl tracking-[0.5em] font-bold"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text)' }}
                value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              <p className="text-xs mt-2" style={{ color: 'var(--text-faint)' }}>Code expires in 10 minutes</p>
            </div>
            <button type="submit" disabled={loading || otp.length !== 6}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 20px rgba(139,0,0,0.3)' }}>
              {loading ? <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Verifying...</span> : 'Verify & Continue'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Didn&apos;t receive the code?</p>
            <button onClick={handleResend} disabled={resending} className="text-sm font-semibold disabled:opacity-50" style={{ color: '#8b0000' }}>
              {resending ? 'Sending...' : 'Resend Code'}
            </button>
          </div>
          <p className="text-center mt-6 text-sm">
            <Link href="/login" className="font-semibold" style={{ color: '#8b0000' }}>← Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerifyOTPPage() {
  return <Suspense><VerifyOTPContent /></Suspense>;
}
