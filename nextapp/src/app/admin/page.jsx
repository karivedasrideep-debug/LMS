'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

const BTN = { background: 'linear-gradient(135deg, #8b0000, #8b0000)', boxShadow: '0 4px 15px rgba(139,0,0,0.3)' };
const EMPTY_COURSE = { title: '', description: '', category: '', level: 'beginner', duration: '', price: 0, isPublished: true };

function AdminContent() {
  const { user: authUser } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authUser && authUser.role !== 'admin') router.replace('/dashboard');
  }, [authUser, router]);

  useEffect(() => {
    if (!authUser || authUser.role !== 'admin') return;
    setLoading(true);
    Promise.allSettled([
      api.get('/admin/users'),
      api.get('/admin/stats'),
      api.get('/courses'),
      api.get('/admin/enrollments'),
    ]).then(([u, s, c, e]) => {
      if (u.status === 'fulfilled') setUsers(u.value.data.users || []);
      if (s.status === 'fulfilled') setStats(s.value.data.stats || null);
      if (c.status === 'fulfilled') setCourses(c.value.data.courses || []);
      if (e.status === 'fulfilled') setEnrollments(e.value.data.enrollments || []);
      if (u.status === 'rejected') console.error('users:', u.reason);
      if (s.status === 'rejected') console.error('stats:', s.reason);
      if (c.status === 'rejected') console.error('courses:', c.reason);
    }).finally(() => setLoading(false));
  }, [authUser]);

  const openCreateCourse = () => { setEditingCourse(null); setCourseForm(EMPTY_COURSE); setShowCourseModal(true); };
  const openEditCourse = (course) => {
    setEditingCourse(course);
    setCourseForm({ title: course.title, description: course.description, category: course.category, level: course.level, duration: course.duration || '', price: course.price || 0, isPublished: course.isPublished });
    setShowCourseModal(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingCourse) {
        const { data } = await api.put(`/courses/${editingCourse._id}`, courseForm);
        setCourses(courses.map(c => c._id === editingCourse._id ? data.course : c));
      } else {
        const { data } = await api.post('/courses', courseForm);
        setCourses([data.course, ...courses]);
      }
      setShowCourseModal(false);
    } catch (err) { alert(err.response?.data?.message || 'Failed to save course'); }
    finally { setSaving(false); }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Delete this course?')) return;
    try { await api.delete(`/courses/${courseId}`); setCourses(courses.filter(c => c._id !== courseId)); }
    catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  const filteredUsers = users.filter(u =>
    u.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const inputClass = "w-full px-3 py-2.5 rounded-xl text-sm outline-none";
  const inputStyle = { background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text)' };

  return (
    <div className="flex h-screen overflow-hidden page-root" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 opacity-0" style={{ animation: 'fadeInDown 0.6s ease-out forwards' }}>
              <h1 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>Admin Dashboard</h1>
              <p className="mt-1" style={{ color: 'var(--text-muted)' }}>Manage users and courses</p>
            </div>

            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: 'Total Users', value: stats.totalUsers, grad: 'linear-gradient(135deg, #8b0000, #c0392b)' },
                  { label: 'Active Users', value: stats.activeUsers, grad: 'linear-gradient(135deg, #27ae60, #2ecc71)' },
                  { label: 'Total Courses', value: stats.totalCourses, grad: 'linear-gradient(135deg, #e8a020, #f1c40f)' },
                  { label: 'Enrollments', value: stats.totalEnrollments, grad: 'linear-gradient(135deg, #8b0000, #e8a020)' },
                ].map((s, i) => (
                  <div key={s.label} className="rounded-2xl p-5 opacity-0" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)', animation: `fadeInUp 0.5s ease-out ${i * 0.08}s forwards` }}>
                    <p className="text-sm" style={{ color: 'var(--text-faint)' }}>{s.label}</p>
                    <p className="text-3xl font-bold mt-1" style={{ background: s.grad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 mb-6 flex-wrap">
              {[['users','👥 Users'],['courses','📚 Courses'],['enrollments','📋 Enrollments']].map(([t, label]) => (
                <button key={t} onClick={() => setTab(t)}
                  className="px-5 py-2 rounded-xl text-sm font-semibold transition-all"
                  style={tab === t ? BTN : { background: 'var(--bg-card)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                  {label}
                </button>
              ))}
            </div>

            {tab === 'users' && (
              <div className="rounded-2xl overflow-hidden opacity-0" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)', animation: 'fadeInUp 0.5s ease-out forwards' }}>
                <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-light)' }}>
                  <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>All Users</h2>
                  <input type="text" placeholder="Search users..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                    className="px-4 py-2 rounded-xl text-sm outline-none w-56" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div className="overflow-x-auto">
                  {loading ? (
                    <div className="p-8 text-center"><div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }} /></div>
                  ) : (
                    <table className="w-full">
                      <thead style={{ background: 'var(--bg-hover)' }}>
                        <tr>{['User', 'Role', 'Department', 'Enrollments', 'Progress', 'Status', ''].map(h => (
                          <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map(user => (
                          <tr key={user._id} className="border-t transition-colors" style={{ borderColor: 'var(--border-light)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ background: 'linear-gradient(135deg, #8b0000, #c0392b)' }}>{user.firstName[0]}{user.lastName[0]}</div>
                                <div><p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{user.firstName} {user.lastName}</p><p className="text-xs" style={{ color: 'var(--text-faint)' }}>{user.email}</p></div>
                              </div>
                            </td>
                            <td className="px-5 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={user.role === 'admin' ? { background: 'rgba(139,0,0,0.08)', color: '#8b0000' } : { background: 'var(--bg-surface)', color: 'var(--text-muted)' }}>{user.role}</span></td>
                            <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>{user.department || '—'}</td>
                            <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>{user.stats.totalEnrollments}</td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                  <div className="h-full rounded-full" style={{ width: `${user.stats.averageProgress}%`, background: 'linear-gradient(90deg, #8b0000, #e8a020)' }} />
                                </div>
                                <span className="text-xs" style={{ color: 'var(--text-faint)' }}>{user.stats.averageProgress}%</span>
                              </div>
                            </td>
                            <td className="px-5 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={user.isActive ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60' } : { background: 'var(--bg)', color: 'var(--text-faint)' }}>{user.isActive ? 'Active' : 'Inactive'}</span></td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <button onClick={() => setSelectedUser(user)} className="text-sm font-semibold" style={{ color: '#8b0000' }}>View</button>
                                <button onClick={async () => {
                                  try {
                                    await api.put(`/admin/users/${user._id}`, { isActive: !user.isActive });
                                    setUsers(users.map(u => u._id === user._id ? { ...u, isActive: !u.isActive } : u));
                                  } catch {}
                                }} className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all"
                                  style={user.isActive ? { background: 'rgba(139,0,0,0.08)', color: '#8b0000' } : { background: 'rgba(39,174,96,0.1)', color: '#27ae60' }}>
                                  {user.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {tab === 'courses' && (
              <div className="opacity-0" style={{ animation: 'fadeInUp 0.5s ease-out forwards' }}>
                <div className="flex justify-end mb-4">
                  <button onClick={openCreateCourse} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:-translate-y-0.5" style={BTN}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Add Course
                  </button>
                </div>
                {loading ? (
                  <div className="p-8 text-center"><div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }} /></div>
                ) : courses.length === 0 ? (
                  <div className="rounded-2xl p-16 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}><p style={{ color: 'var(--text-faint)' }}>No courses yet.</p></div>
                ) : (
                  <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)' }}>
                    <table className="w-full">
                      <thead style={{ background: 'var(--bg-hover)' }}>
                        <tr>{['Course', 'Category', 'Level', 'Duration', 'Status', 'Actions'].map(h => (
                          <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {courses.map(course => (
                          <tr key={course._id} className="border-t transition-colors" style={{ borderColor: 'var(--border-light)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <td className="px-5 py-4"><p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{course.title}</p><p className="text-xs mt-0.5 line-clamp-1" style={{ color: 'var(--text-faint)' }}>{course.description}</p></td>
                            <td className="px-5 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(139,0,0,0.08)', color: '#8b0000' }}>{course.category}</span></td>
                            <td className="px-5 py-4 text-sm capitalize" style={{ color: 'var(--text-muted)' }}>{course.level}</td>
                            <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>{course.duration || '—'}</td>
                            <td className="px-5 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={course.isPublished ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60' } : { background: 'var(--bg)', color: 'var(--text-faint)' }}>{course.isPublished ? 'Published' : 'Draft'}</span></td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <button onClick={() => openEditCourse(course)} className="text-sm font-semibold" style={{ color: '#8b0000' }}>Edit</button>
                                <button onClick={() => handleDeleteCourse(course._id)} className="text-sm font-semibold" style={{ color: '#c0392b' }}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'enrollments' && (
              <div className="rounded-2xl overflow-hidden opacity-0" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)', animation: 'fadeInUp 0.5s ease-out forwards' }}>
                <div className="p-5 border-b" style={{ borderColor: 'var(--border-light)' }}>
                  <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>All Enrollments</h2>
                </div>
                <div className="overflow-x-auto">
                  {loading ? (
                    <div className="p-8 text-center"><div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }} /></div>
                  ) : enrollments.length === 0 ? (
                    <div className="p-12 text-center"><p style={{ color: 'var(--text-faint)' }}>No enrollments yet.</p></div>
                  ) : (
                    <table className="w-full">
                      <thead style={{ background: 'var(--bg-hover)' }}>
                        <tr>{['User', 'Course', 'Progress', 'Status', 'Certificate', 'Enrolled'].map(h => (
                          <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {enrollments.map(e => (
                          <tr key={e._id} className="border-t transition-colors" style={{ borderColor: 'var(--border-light)' }}
                            onMouseEnter={ev => ev.currentTarget.style.background = 'var(--bg-hover)'}
                            onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}>
                            <td className="px-5 py-4 text-sm font-medium" style={{ color: 'var(--text)' }}>{e.userName}</td>
                            <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-muted)' }}>{e.courseTitle}</td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                  <div className="h-full rounded-full" style={{ width: `${e.completionPercentage}%`, background: 'linear-gradient(90deg, #8b0000, #e8a020)' }} />
                                </div>
                                <span className="text-xs font-semibold" style={{ color: '#e8a020' }}>{e.completionPercentage}%</span>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                                style={e.status === 'completed' ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60' } : { background: 'rgba(139,0,0,0.08)', color: '#8b0000' }}>
                                {e.status}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              {e.certificateIssued
                                ? <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: 'rgba(39,174,96,0.1)', color: '#27ae60' }}>Issued</span>
                                : <span className="text-xs" style={{ color: 'var(--text-faint)' }}>�</span>}
                            </td>
                            <td className="px-5 py-4 text-xs" style={{ color: 'var(--text-faint)' }}>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User detail modal */}
      {selectedUser && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <div className="rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-light)' }}>
              <h3 className="text-xl font-bold" style={{ color: 'var(--text)' }}>{selectedUser.firstName} {selectedUser.lastName}</h3>
              <button onClick={() => setSelectedUser(null)} style={{ color: 'var(--text-faint)' }}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                {[['Email', selectedUser.email], ['Role', selectedUser.role], ['Department', selectedUser.department || '�'], ['Joined', new Date(selectedUser.createdAt).toLocaleDateString()]].map(([l, v]) => (
                  <div key={l}><p style={{ color: 'var(--text-faint)' }}>{l}</p><p className="font-medium mt-0.5" style={{ color: 'var(--text)' }}>{v}</p></div>
                ))}
              </div>
              <h4 className="font-bold mb-3" style={{ color: 'var(--text)' }}>Enrolled Courses</h4>
              {selectedUser.enrollments.length === 0 ? <p className="text-sm" style={{ color: 'var(--text-faint)' }}>No enrollments yet</p> : (
                <div className="space-y-3">
                  {selectedUser.enrollments.map(e => (
                    <div key={e._id} className="rounded-xl p-4" style={{ border: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{e.course.title}</p>
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={e.status === 'completed' ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60' } : { background: 'rgba(139,0,0,0.08)', color: '#8b0000' }}>{e.status}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                          <div className="h-full rounded-full" style={{ width: `${e.completionPercentage}%`, background: 'linear-gradient(90deg, #8b0000, #e8a020)' }} />
                        </div>
                        <span className="text-xs font-semibold" style={{ color: '#e8a020' }}>{e.completionPercentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Course modal */}
      {showCourseModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <div className="rounded-2xl shadow-2xl max-w-lg w-full" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-light)' }}>
              <h3 className="text-xl font-bold" style={{ color: 'var(--text)' }}>{editingCourse ? 'Edit Course' : 'Create Course'}</h3>
              <button onClick={() => setShowCourseModal(false)} style={{ color: 'var(--text-faint)' }}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSaveCourse} className="p-6 space-y-4">
              {[['Title', 'title', 'text', 'Course title'], ['Description', 'description', 'textarea', 'Course description'], ['Category', 'category', 'text', 'e.g. SAP, AWS'], ['Duration', 'duration', 'text', 'e.g. 10 hours']].map(([label, key, type, ph]) => (
                <div key={key}>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>{label}</label>
                  {type === 'textarea'
                    ? <textarea required rows={3} className={inputClass} style={inputStyle} placeholder={ph} value={courseForm[key]} onChange={e => setCourseForm({ ...courseForm, [key]: e.target.value })} onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                    : <input required={key !== 'duration'} type={type} className={inputClass} style={inputStyle} placeholder={ph} value={courseForm[key]} onChange={e => setCourseForm({ ...courseForm, [key]: e.target.value })} onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />}
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Level</label>
                  <select className={inputClass} style={inputStyle} value={courseForm.level} onChange={e => setCourseForm({ ...courseForm, level: e.target.value })}>
                    <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Price ($)</label>
                  <input type="number" min="0" className={inputClass} style={inputStyle} value={courseForm.price} onChange={e => setCourseForm({ ...courseForm, price: Number(e.target.value) })} onFocus={e => e.target.style.borderColor = '#8b0000'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="pub" checked={courseForm.isPublished} onChange={e => setCourseForm({ ...courseForm, isPublished: e.target.checked })} className="w-4 h-4" style={{ accentColor: '#8b0000' }} />
                <label htmlFor="pub" className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Publish immediately</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCourseModal(false)} className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors" style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}>Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50" style={BTN}>{saving ? 'Saving...' : editingCourse ? 'Save Changes' : 'Create Course'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return <ProtectedRoute><AdminContent /></ProtectedRoute>;
}
