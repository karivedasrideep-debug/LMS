'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/axios';
import Sidebar from '@/components/Sidebar';
import TopNav from '@/components/TopNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { createCertificate } from '@/utils/generateCertificate';

const BTN = { background: 'linear-gradient(135deg, #8b0000, #c0392b)', boxShadow: '0 4px 15px rgba(139,0,0,0.3)' };

function CourseDetailContent() {
  const { enrollmentId } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('documents');
  const [activeDoc, setActiveDoc] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [lastAttempt, setLastAttempt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const viewStartRef = useRef(null);
  const activeDocRef = useRef(null);

  useEffect(() => { fetchEnrollment(); return () => { flushViewTime(); }; }, [enrollmentId]);

  const startViewTimer = (docId) => { flushViewTime(); activeDocRef.current = docId; viewStartRef.current = Date.now(); };
  const flushViewTime = async () => {
    if (!viewStartRef.current || !activeDocRef.current) return;
    const seconds = Math.round((Date.now() - viewStartRef.current) / 1000);
    viewStartRef.current = null;
    if (seconds < 2) return;
    try { await api.post(`/enrollments/${enrollmentId}/view-time`, { documentId: activeDocRef.current, seconds }); } catch {}
  };

  const fetchEnrollment = async () => {
    try {
      const { data } = await api.get(`/enrollments/${enrollmentId}`);
      setEnrollment(data.enrollment);
      const attempt = data.enrollment.quizAttempts?.slice(-1)[0];
      if (attempt) {
        const prev = {};
        attempt.answers.forEach((a, i) => { prev[i] = a.selectedOption; });
        setQuizAnswers(prev); setLastAttempt(attempt);
      }
    } catch { setError('Failed to load course.'); }
    finally { setLoading(false); }
  };

  const markDocRead = async (docId) => {
    try { await api.put(`/enrollments/${enrollmentId}/document-read`, { documentId: docId }); fetchEnrollment(); } catch {}
  };

  const submitQuiz = async () => {
    const questions = enrollment?.course?.quiz?.questions || [];
    if (Object.keys(quizAnswers).length < questions.length) { setError('Please answer all questions before submitting.'); return; }
    setSubmitting(true); setError('');
    try {
      const answers = questions.map((q, i) => ({ questionId: q._id, selectedOption: quizAnswers[i] }));
      const { data } = await api.post(`/enrollments/${enrollmentId}/quiz`, { answers });
      setLastAttempt({ score: data.score, passed: data.passed, answers });
      fetchEnrollment();
    } catch (err) { setError(err.response?.data?.message || 'Failed to submit quiz.'); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      <Sidebar /><div className="flex-1 flex flex-col"><TopNav />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: '#8b0000' }} />
        </div>
      </div>
    </div>
  );

  if (!enrollment) return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      <Sidebar /><div className="flex-1 flex flex-col"><TopNav />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="mb-4 font-semibold" style={{ color: '#c0392b' }}>{error || 'Course not found.'}</p>
            <button onClick={() => router.push('/my-learning')} className="px-5 py-2 rounded-xl text-white text-sm font-semibold" style={BTN}>Back to My Learning</button>
          </div>
        </div>
      </div>
    </div>
  );

  const course = enrollment.course;
  const documents = course?.documents || [];
  const questions = course?.quiz?.questions || [];
  const readDocIds = (enrollment.documentsRead || []).map(id => id.toString());
  const allDocsRead = documents.length > 0 && documents.every(d => readDocIds.includes(d._id?.toString()));
  const quizPassed = enrollment.certificateIssued || lastAttempt?.passed;
  const completionPct = enrollment.completionPercentage || 0;

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopNav />
        <div className="flex-1 p-6 lg:p-8">
          <div className="max-w-5xl mx-auto">

            {/* Header */}
            <div className="mb-6">
              <button onClick={() => router.push('/my-learning')}
                className="flex items-center gap-2 text-sm mb-4 font-medium transition-colors"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#8b0000'}
                onMouseLeave={e => e.currentTarget.style.color = '#888'}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Back to My Learning
              </button>

              <div className="rounded-2xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)' }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>{course?.title}</h1>
                    <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>{course?.description}</p>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: 'rgba(139,0,0,0.08)', color: '#8b0000' }}>{course?.category}</span>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold capitalize" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>{course?.level}</span>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                        style={enrollment.status === 'completed'
                          ? { background: 'rgba(39,174,96,0.1)', color: '#27ae60' }
                          : { background: 'var(--bg)', color: 'var(--text-muted)' }}>
                        {enrollment.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-3xl font-bold" style={{ color: '#8b0000' }}>{completionPct}%</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-faint)' }}>Complete</div>
                    <div className="w-24 h-2 rounded-full mt-2 overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
                      <div className="h-full rounded-full" style={{ width: completionPct + '%', background: 'linear-gradient(90deg, #8b0000, #e8a020)' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              {[
                ['documents', `📄 Documents (${readDocIds.length}/${documents.length})`],
                ['quiz', `📝 Quiz${quizPassed ? ' ✓' : lastAttempt ? ' ✗' : ''}`]
              ].map(([key, label]) => (
                <button key={key} onClick={() => setActiveTab(key)}
                  className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={activeTab === key ? BTN : { color: 'var(--text-muted)' }}>
                  {label}
                </button>
              ))}
            </div>

            {/* Documents tab */}
            {activeTab === 'documents' && (
              <div className="flex gap-5">
                {/* Doc list sidebar */}
                <div className="w-56 flex-shrink-0 space-y-2">
                  {documents.length === 0 ? (
                    <div className="rounded-xl p-4 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <p className="text-sm" style={{ color: 'var(--text-faint)' }}>No documents</p>
                    </div>
                  ) : documents.map((doc, i) => {
                    const isRead = readDocIds.includes(doc._id?.toString());
                    return (
                      <button key={i}
                        onClick={() => { flushViewTime(); setActiveDoc(i); startViewTimer(doc._id); }}
                        className="w-full text-left p-3 rounded-xl transition-all"
                        style={{
                          border: `1px solid ${activeDoc === i ? '#8b0000' : '#e2e2e2'}`,
                          background: activeDoc === i ? 'rgba(139,0,0,0.05)' : '#fff',
                          boxShadow: activeDoc === i ? '0 2px 8px rgba(139,0,0,0.1)' : 'none'
                        }}>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                            style={isRead
                              ? { background: 'linear-gradient(135deg, #8b0000, #c0392b)', color: 'white' }
                              : { background: 'var(--bg)', color: 'var(--text-faint)' }}>
                            {isRead ? '✓' : i + 1}
                          </div>
                          <span className="text-xs font-medium line-clamp-2" style={{ color: activeDoc === i ? '#8b0000' : '#555' }}>{doc.title}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Doc content */}
                {documents[activeDoc] && (
                  <div className="flex-1 rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 12px var(--shadow-card)' }}>
                    <div className="px-6 py-4 border-b flex items-start justify-between gap-4" style={{ borderColor: 'var(--border-light)' }}>
                      <div>
                        <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>{documents[activeDoc].title}</h2>
                        <p className="text-sm mt-0.5" style={{ color: 'var(--text-faint)' }}>{documents[activeDoc].description}</p>
                      </div>
                      {!readDocIds.includes(documents[activeDoc]._id?.toString())
                        ? <button onClick={() => markDocRead(documents[activeDoc]._id)}
                            className="px-4 py-2 rounded-xl text-sm font-semibold text-white flex-shrink-0" style={BTN}>
                            Mark as Read
                          </button>
                        : <span className="px-3 py-1.5 rounded-xl text-sm font-semibold flex-shrink-0"
                            style={{ background: 'rgba(39,174,96,0.1)', color: '#27ae60' }}>✓ Read</span>}
                    </div>

                    <div className="p-6">
                      {documents[activeDoc].externalLink ? (
                        <div className="flex flex-col items-center justify-center py-12 gap-4">
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(139,0,0,0.08)' }}>
                            <svg className="w-8 h-8" style={{ color: '#8b0000' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </div>
                          <div className="text-center">
                            <p className="font-semibold mb-1" style={{ color: 'var(--text)' }}>External Document</p>
                            <p className="text-sm mb-4" style={{ color: 'var(--text-faint)' }}>Your viewing time will be tracked automatically</p>
                            <a href={documents[activeDoc].externalLink} target="_blank" rel="noopener noreferrer"
                              onClick={() => startViewTimer(documents[activeDoc]._id)}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold text-sm" style={BTN}>
                              Open Document
                            </a>
                          </div>
                        </div>
                      ) : (
                        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                          {documents[activeDoc].content}
                        </pre>
                      )}
                    </div>

                    <div className="px-6 py-4 border-t flex justify-between" style={{ borderColor: 'var(--border-light)' }}>
                      <button onClick={() => setActiveDoc(Math.max(0, activeDoc - 1))} disabled={activeDoc === 0}
                        className="px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
                        style={{ background: 'var(--bg)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                        ← Previous
                      </button>
                      {activeDoc < documents.length - 1
                        ? <button onClick={() => { if (!readDocIds.includes(documents[activeDoc]._id?.toString())) markDocRead(documents[activeDoc]._id); setActiveDoc(activeDoc + 1); }}
                            className="px-4 py-2 rounded-xl text-sm font-semibold text-white" style={BTN}>Next →</button>
                        : <button onClick={() => { if (!readDocIds.includes(documents[activeDoc]._id?.toString())) markDocRead(documents[activeDoc]._id); setActiveTab('quiz'); }}
                            className="px-4 py-2 rounded-xl text-sm font-semibold text-white" style={BTN}>Go to Quiz →</button>}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quiz tab */}
            {activeTab === 'quiz' && (
              <div>
                {!allDocsRead && !lastAttempt && documents.length > 0 && (
                  <div className="flex items-center gap-3 p-4 rounded-xl mb-5" style={{ background: 'rgba(232,160,32,0.08)', border: '1px solid rgba(232,160,32,0.3)' }}>
                    <svg className="w-5 h-5 flex-shrink-0" style={{ color: '#e8a020' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-medium" style={{ color: '#e8a020' }}>
                      Read all documents first for the best experience. ({readDocIds.length}/{documents.length} read)
                    </p>
                  </div>
                )}

                {/* Result banner */}
                {lastAttempt && (
                  <div className="rounded-2xl p-5 mb-6"
                    style={{
                      background: quizPassed ? 'rgba(39,174,96,0.06)' : 'rgba(139,0,0,0.06)',
                      border: `1px solid ${quizPassed ? 'rgba(39,174,96,0.25)' : 'rgba(139,0,0,0.25)'}`
                    }}>
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white flex-shrink-0"
                        style={{ background: quizPassed ? 'linear-gradient(135deg, #27ae60, #2ecc71)' : 'linear-gradient(135deg, #8b0000, #c0392b)' }}>
                        {lastAttempt.score}%
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
                          {quizPassed ? '🎉 Quiz Passed!' : '❌ Quiz Failed'}
                        </h3>
                        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          Score: {lastAttempt.score}% — Passing score: 80%
                        </p>
                        {quizPassed && <p className="text-sm font-semibold mt-1" style={{ color: '#27ae60' }}>🏆 Certificate earned!</p>}
                        {!quizPassed && (
                          <button onClick={() => { setLastAttempt(null); setQuizAnswers({}); }}
                            className="mt-2 px-4 py-1.5 rounded-lg text-sm font-semibold text-white" style={BTN}>
                            Retry Quiz
                          </button>
                        )}
                      </div>
                      {quizPassed && (
                        <button
                          onClick={() => createCertificate({
                            studentName: `${user?.firstName} ${user?.lastName}`,
                            courseName: course?.title,
                            score: lastAttempt.score,
                            completedAt: enrollment.completedAt || new Date(),
                            department: user?.department || '',
                          })}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold flex-shrink-0 transition-all hover:-translate-y-0.5"
                          style={BTN}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Download Certificate
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Questions */}
                <div className="space-y-4">
                  {questions.map((q, qi) => {
                    const isSubmitted = !!lastAttempt;
                    const userAnswer = quizAnswers[qi];
                    const correctIdx = q.options.findIndex(o => o.isCorrect);
                    return (
                      <div key={qi} className="rounded-2xl p-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                        <p className="font-semibold mb-3 text-sm" style={{ color: 'var(--text)' }}>
                          <span className="font-bold mr-1" style={{ color: '#8b0000' }}>Q{qi + 1}.</span>{q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oi) => {
                            let borderColor = '#e2e2e2', bg = '#fafafa', color = '#555';
                            if (isSubmitted) {
                              if (oi === correctIdx)      { borderColor = 'rgba(39,174,96,0.5)';  bg = 'rgba(39,174,96,0.07)';  color = '#27ae60'; }
                              else if (oi === userAnswer) { borderColor = 'rgba(139,0,0,0.4)';    bg = 'rgba(139,0,0,0.06)';    color = '#c0392b'; }
                            } else if (userAnswer === oi) { borderColor = '#8b0000'; bg = 'rgba(139,0,0,0.06)'; color = '#8b0000'; }
                            return (
                              <button key={oi} disabled={isSubmitted}
                                onClick={() => !isSubmitted && setQuizAnswers(prev => ({ ...prev, [qi]: oi }))}
                                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
                                style={{ border: `1.5px solid ${borderColor}`, background: bg, color, cursor: isSubmitted ? 'default' : 'pointer' }}>
                                <span className="font-bold mr-2">{String.fromCharCode(65 + oi)}.</span>{opt.text}
                              </button>
                            );
                          })}
                        </div>
                        {isSubmitted && q.explanation && (
                          <p className="mt-3 text-xs p-3 rounded-lg" style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)', border: '1px solid #f0f0f0' }}>
                            <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>Explanation: </span>{q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!lastAttempt && questions.length > 0 && (
                  <div className="mt-5">
                    {error && <p className="text-sm mb-3 font-medium" style={{ color: '#c0392b' }}>{error}</p>}
                    <button onClick={submitQuiz} disabled={submitting}
                      className="px-8 py-3 rounded-xl text-white font-semibold disabled:opacity-60 transition-all hover:-translate-y-0.5"
                      style={BTN}>
                      {submitting ? 'Submitting...' : `Submit Quiz (${Object.keys(quizAnswers).length}/${questions.length} answered)`}
                    </button>
                  </div>
                )}

                {questions.length === 0 && (
                  <div className="rounded-2xl p-12 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <div className="text-4xl mb-3">📝</div>
                    <p className="font-semibold" style={{ color: 'var(--text-muted)' }}>No quiz available for this course yet.</p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default function CourseDetailPage() {
  return <ProtectedRoute><CourseDetailContent /></ProtectedRoute>;
}
