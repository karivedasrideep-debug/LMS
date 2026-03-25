'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useRouter } from 'next/navigation';

const BTN = { background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 15px rgba(139,0,0,0.3)' };
const INPUT = { background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text)' };

function Toggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} type="button"
      className="relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0"
      style={{ background: on ? '#8b0000' : 'var(--bg-surface)' }}>
      <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
        style={{ transform: on ? 'translateX(20px)' : 'translateX(0)' }} />
    </button>
  );
}

function SettingRow({ icon, label, desc, children }) {
  return (
    <div className="flex items-center justify-between py-4 border-b last:border-0"
      style={{ borderColor: 'var(--border-light)' }}>
      <div className="flex items-center gap-3">
        <span className="text-xl w-8 text-center">{icon}</span>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{label}</p>
          {desc && <p className="text-xs mt-0.5" style={{ color: 'var(--text-faint)' }}>{desc}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function SettingsContent() {
  const { user, logout } = useAuth();
  const { dark, toggle: toggleTheme } = useTheme();
  const router = useRouter();

  const [notifEnroll,   setNotifEnroll]   = useState(true);
  const [notifProgress, setNotifProgress] = useState(true);
  const [notifCert,     setNotifCert]     = useState(true);
  const [compactMode,   setCompactMode]   = useState(false);
  const [language,      setLanguage]      = useState('en');

  const [pwForm,   setPwForm]   = useState({ current: '', newPw: '', confirm: '' });
  const [pwMsg,    setPwMsg]    = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('lms_settings') || '{}');
    if (saved.notifEnroll    !== undefined) setNotifEnroll(saved.notifEnroll);
    if (saved.notifProgress  !== undefined) setNotifProgress(saved.notifProgress);
    if (saved.notifCert      !== undefined) setNotifCert(saved.notifCert);
    if (saved.compactMode    !== undefined) setCompactMode(saved.compactMode);
    if (saved.language       !== undefined) setLanguage(saved.language);
  }, []);

  const save = (patch) => {
    const current = JSON.parse(localStorage.getItem('lms_settings') || '{}');
    localStorage.setItem('lms_settings', JSON.stringify({ ...current, ...patch }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) { setPwMsg('Passwords do not match.'); return; }
    if (pwForm.newPw.length < 6) { setPwMsg('Password must be at least 6 characters.'); return; }
    setPwSaving(true); setPwMsg('');
    try {
      await api.put('/users/' + user._id + '/password', { currentPassword: pwForm.current, newPassword: pwForm.newPw });
      setPwMsg('Password changed successfully.');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err) {
      setPwMsg(err.response?.data?.message || 'Failed to change password.');
    } finally { setPwSaving(false); }
  };

  const card = { background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)' };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-2xl mx-auto space-y-5">

            {/* Page title */}
            <div className="opacity-0" style={{ animation: 'fadeInDown 0.4s ease-out forwards' }}>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Settings</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-faint)' }}>Manage your preferences and account security</p>
            </div>

            {/* Appearance */}
            <div className="rounded-2xl overflow-hidden opacity-0" style={{ ...card, animation: 'fadeInUp 0.4s ease-out 0.05s forwards' }}>
              <div className="px-6 py-3 border-b" style={{ borderColor: 'var(--border-light)', background: 'var(--bg-surface)' }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-faint)' }}>Appearance</p>
              </div>
              <div className="px-6">
                <SettingRow icon="🌙" label="Dark Mode" desc="Switch between light and dark theme">
                  <Toggle on={dark} onChange={() => toggleTheme()} />
                </SettingRow>
                <SettingRow icon="📐" label="Compact Mode" desc="Reduce spacing for a denser layout">
                  <Toggle on={compactMode} onChange={v => { setCompactMode(v); save({ compactMode: v }); }} />
                </SettingRow>
                <SettingRow icon="🌐" label="Language" desc="Choose your display language">
                  <select value={language} onChange={e => { setLanguage(e.target.value); save({ language: e.target.value }); }}
                    className="text-sm rounded-lg px-3 py-1.5 outline-none"
                    style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                    <option value="en">English</option>
                    <option value="ta">Tamil</option>
                    <option value="hi">Hindi</option>
                  </select>
                </SettingRow>
              </div>
            </div>

            {/* Notifications */}
            <div className="rounded-2xl overflow-hidden opacity-0" style={{ ...card, animation: 'fadeInUp 0.4s ease-out 0.1s forwards' }}>
              <div className="px-6 py-3 border-b" style={{ borderColor: 'var(--border-light)', background: 'var(--bg-surface)' }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-faint)' }}>Notifications</p>
              </div>
              <div className="px-6">
                <SettingRow icon="📩" label="Enrollment Alerts" desc="Notify when enrolled in a new course">
                  <Toggle on={notifEnroll} onChange={v => { setNotifEnroll(v); save({ notifEnroll: v }); }} />
                </SettingRow>
                <SettingRow icon="📈" label="Progress Updates" desc="Notify on course progress milestones">
                  <Toggle on={notifProgress} onChange={v => { setNotifProgress(v); save({ notifProgress: v }); }} />
                </SettingRow>
                <SettingRow icon="🏆" label="Certificate Alerts" desc="Notify when a certificate is issued">
                  <Toggle on={notifCert} onChange={v => { setNotifCert(v); save({ notifCert: v }); }} />
                </SettingRow>
              </div>
            </div>

            {/* Security — Change Password */}
            <div className="rounded-2xl overflow-hidden opacity-0" style={{ ...card, animation: 'fadeInUp 0.4s ease-out 0.15s forwards' }}>
              <div className="px-6 py-3 border-b" style={{ borderColor: 'var(--border-light)', background: 'var(--bg-surface)' }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-faint)' }}>Security</p>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm font-semibold mb-4" style={{ color: 'var(--text)' }}>Change Password</p>
                <form onSubmit={handleChangePassword} className="space-y-3">
                  {[['Current Password','current'],['New Password','newPw'],['Confirm New Password','confirm']].map(([label, key]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>{label}</label>
                      <input required type="password" className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={INPUT}
                        value={pwForm[key]} onChange={e => setPwForm({ ...pwForm, [key]: e.target.value })}
                        onFocus={e => e.target.style.borderColor = '#8b0000'}
                        onBlur={e => e.target.style.borderColor = 'var(--border)'}/>
                    </div>
                  ))}
                  {pwMsg && (
                    <p className="text-sm" style={{ color: pwMsg.includes('success') ? '#27ae60' : '#c0392b' }}>{pwMsg}</p>
                  )}
                  <button type="submit" disabled={pwSaving}
                    className="w-full py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 mt-1" style={BTN}>
                    {pwSaving ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </div>

            {/* Account */}
            <div className="rounded-2xl overflow-hidden opacity-0"
              style={{ ...card, border: '1px solid rgba(139,0,0,0.2)', animation: 'fadeInUp 0.4s ease-out 0.2s forwards' }}>
              <div className="px-6 py-3 border-b"
                style={{ borderColor: 'rgba(139,0,0,0.15)', background: 'rgba(139,0,0,0.04)' }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#8b0000' }}>Account</p>
              </div>
              <div className="px-6">
                <SettingRow icon="🚪" label="Sign Out" desc="Log out of your account on this device">
                  <button onClick={() => { logout(); router.push('/login'); }}
                    className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-all"
                    style={{ border: '1px solid #8b0000', color: '#8b0000' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#8b0000'; e.currentTarget.style.color = 'white'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8b0000'; }}>
                    Sign Out
                  </button>
                </SettingRow>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return <ProtectedRoute><SettingsContent /></ProtectedRoute>;
}
