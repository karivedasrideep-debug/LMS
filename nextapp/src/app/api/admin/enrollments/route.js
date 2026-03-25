import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  const { rows } = await query(`
    SELECT e.id, e.status, e.completion_percentage, e.certificate_issued, e.enrolled_at,
           u.first_name, u.last_name, u.email,
           c.title as course_title
    FROM enrollments e
    JOIN users u ON e.user_id = u.id
    JOIN courses c ON e.course_id = c.id
    ORDER BY e.enrolled_at DESC
    LIMIT 200
  `);

  const enrollments = rows.map(r => ({
    _id:                  String(r.id),
    userName:             r.first_name + ' ' + r.last_name,
    userEmail:            r.email,
    courseTitle:          r.course_title,
    status:               r.status,
    completionPercentage: r.completion_percentage,
    certificateIssued:    r.certificate_issued,
    enrolledAt:           r.enrolled_at,
  }));

  return NextResponse.json({ success: true, count: enrollments.length, enrollments });
}
