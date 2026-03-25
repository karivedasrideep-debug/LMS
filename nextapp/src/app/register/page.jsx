'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '', department: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const response = await register(formData);
      if (response?.otp) alert(`Development Mode: Your OTP is ${response.otp}`);
      router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const inputStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text)' };

  return (
    <div className="min-h-screen flex page-root" style={{ background: 'var(--bg)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between p-12 relative overflow-hidden" style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}>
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
            Start Your<br />
            <span style={{ background: 'linear-gradient(90deg, #8b0000, #e8a020)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Journey</span>
          </h2>
          <p className="leading-relaxed mb-8" style={{ color: 'var(--text-muted)' }}>Join professionals growing their skills on our platform.</p>
          <div className="space-y-3">
            {[ 'Learn at your own pace', 'Track your progress', 'Get certified'].map(f => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #8b0000, #e8a020)' }}>
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                </div>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 p-4 rounded-xl" style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
          <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>"The best investment you can make is in yourself."</p>
          <p className="text-xs mt-2 font-semibold" style={{ color: '#e8a020' }}>— Warren Buffett</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-8" style={{ background: 'var(--bg)' }}>
        <div className="w-full max-w-lg">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 relative flex-shrink-0">
              <Image src="/arohak-logo.png" alt="Arohak" fill style={{ objectFit: 'contain' }} />
            </div>
            <span className="font-bold text-xl" style={{ color: 'var(--text)' }}>Arohak LMS</span>
          </div>

          <div className="mb-6">
            <h2 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>Create Account</h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>Only <span style={{ color: '#8b0000' }}>@arohak.com</span> emails are allowed</p>
          </div>

          {error && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5 text-sm" style={{ background: 'rgba(139,0,0,0.06)', border: '1px solid rgba(139,0,0,0.3)', color: '#8b0000' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[['First Name', 'firstName', 'John'], ['Last Name', 'lastName', 'Doe']].map(([label, key, ph]) => (
                <div key={key}>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>{label}</label>
                  <input type="text" required placeholder={ph} className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={inputStyle}
                    value={formData[key]} onChange={e => setFormData({ ...formData, [key]: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              ))}
            </div>
            {[
              { label: 'Company Email', key: 'email', type: 'email', ph: 'you@arohak.com' },
              { label: 'Department', key: 'department', type: 'text', ph: 'e.g. Engineering' },
              { label: 'Password', key: 'password', type: 'password', ph: 'Min. 8 characters' },
            ].map(({ label, key, type, ph }) => (
              <div key={key}>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>{label}</label>
                <input type={type} required={key !== 'department'} minLength={key === 'password' ? 8 : undefined} placeholder={ph}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={inputStyle}
                  value={formData[key]} onChange={e => setFormData({ ...formData, [key]: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all duration-200 disabled:opacity-50 mt-2"
              style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 20px rgba(139,0,0,0.3)' }}>
              {loading ? <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Creating Account...</span> : 'Create Account & Verify Email'}
            </button>
          </form>
          <p className="text-center mt-5 text-sm" style={{ color: 'var(--text-muted)' }}>
            Already have an account? <Link href="/login" className="font-semibold" style={{ color: '#8b0000' }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
