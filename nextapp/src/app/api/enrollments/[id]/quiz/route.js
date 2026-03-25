import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function POST(req, { params }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { id } = await params;
  const { answers } = await req.json();
  // answers: [{questionId, selectedOption}] from frontend

  const { rows } = await query(`
    SELECT e.*, c.quiz, c.documents FROM enrollments e
    JOIN courses c ON e.course_id=c.id
    WHERE e.id=$1 AND e.user_id=$2
  `, [id, user.id]);

  if (!rows.length) return NextResponse.json({ message: 'Enrollment not found' }, { status: 404 });

  const enrollment = rows[0];
  const quiz = enrollment.quiz;
  if (!quiz || !quiz.questions) return NextResponse.json({ message: 'No quiz for this course' }, { status: 400 });

  // Grade quiz — answers is array of {questionId, selectedOption}
  let correct = 0;
  quiz.questions.forEach((q, i) => {
    const ans = Array.isArray(answers) ? answers[i] : null;
    if (!ans) return;
    const selectedIdx = ans.selectedOption;
    const correctIdx  = q.options?.findIndex(o => o.isCorrect);
    if (selectedIdx === correctIdx) correct++;
  });

  const total = quiz.questions.length;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passingScore = 80; // Certificate requires 80% minimum
  const passed = score >= passingScore;

  const attempts = Array.isArray(enrollment.quiz_attempts) ? enrollment.quiz_attempts : [];
  attempts.push({ score, passed, answers, submittedAt: new Date().toISOString() });

  const bestScore = Math.max(enrollment.best_score || 0, score);
  const docsRead  = Array.isArray(enrollment.documents_read) ? enrollment.documents_read : [];
  const totalDocs = enrollment.documents?.length || 0;
  const docCompletion = totalDocs > 0 ? Math.round((docsRead.length / totalDocs) * 100) : 100;
  const completion = passed ? 100 : docCompletion;

  let certificateIssued    = enrollment.certificate_issued;
  let certificateIssuedAt  = enrollment.certificate_issued_at;
  let completedAt          = enrollment.completed_at;

  if (passed && !certificateIssued) {
    certificateIssued   = true;
    certificateIssuedAt = new Date().toISOString();
    completedAt         = new Date().toISOString();
    await query(
      'INSERT INTO notifications (user_id,type,title,message,link) VALUES ($1,$2,$3,$4,$5)',
      [user.id, 'certificate', 'Certificate Earned', 'Congratulations! You passed the quiz and earned a certificate.', '/course/' + id]
    );
  }

  await query(
    `UPDATE enrollments SET quiz_attempts=$1, best_score=$2, completion_percentage=$3,
     certificate_issued=$4, certificate_issued_at=$5, completed_at=$6, status=$7, updated_at=NOW() WHERE id=$8`,
    [JSON.stringify(attempts), bestScore, completion, certificateIssued, certificateIssuedAt, completedAt,
     passed ? 'completed' : enrollment.status, id]
  );

  return NextResponse.json({ success: true, score, passed, correct, total, bestScore });
}
