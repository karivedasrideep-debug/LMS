'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/axios';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (newPassword !== confirmPassword) return setError('Passwords do not match');
    if (newPassword.length < 8) return setError('Password must be at least 8 characters');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email, newPassword });
      alert('Password reset successful! Please login with your new password.');
      router.push('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed');
    } finally { setLoading(false); }
  };

  const inputStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text)' };

  return (
    <div className="min-h-screen flex page-root" style={{ background: 'var(--bg)' }}>
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-start gap-12 p-12 pt-16 relative overflow-hidden" style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}>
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
            Reset Your<br />
            <span style={{ background: 'linear-gradient(90deg, #8b0000, #e8a020)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Password</span>
          </h2>
          <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>Enter your registered email and choose a new password.</p>
        </div>

      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8" style={{ background: 'var(--bg)' }}>
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>Reset Password</h2>
            <p className="mt-2" style={{ color: 'var(--text-muted)' }}>Enter your email and choose a new password</p>
          </div>
          {error && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6 text-sm" style={{ background: 'rgba(139,0,0,0.06)', border: '1px solid rgba(139,0,0,0.3)', color: '#8b0000' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { label: 'Email Address', val: email, set: setEmail, type: 'email', ph: 'you@arohak.com' },
              { label: 'New Password', val: newPassword, set: setNewPassword, type: 'password', ph: 'Min. 8 characters' },
              { label: 'Confirm Password', val: confirmPassword, set: setConfirmPassword, type: 'password', ph: 'Repeat password' },
            ].map(({ label, val, set, type, ph }) => (
              <div key={label}>
                <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>{label}</label>
                <input type={type} required minLength={type === 'password' ? 8 : undefined} placeholder={ph}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={inputStyle}
                  value={val} onChange={e => set(e.target.value)}
                  onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 20px rgba(139,0,0,0.3)' }}>
              {loading ? <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Resetting...</span> : 'Reset Password'}
            </button>
          </form>
          <p className="text-center mt-6 text-sm">
            <Link href="/login" className="font-semibold" style={{ color: '#8b0000' }}>← Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
