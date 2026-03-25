import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  const { rows } = await query(`
    SELECT
      (SELECT COUNT(id)::int FROM users WHERE role='student')                          AS total_users,
      (SELECT COUNT(id)::int FROM users WHERE role='student' AND is_active=TRUE)       AS active_users,
      (SELECT COUNT(id)::int FROM courses WHERE is_published=TRUE)                     AS total_courses,
      (SELECT COUNT(id)::int FROM enrollments)                                         AS total_enrollments,
      (SELECT COUNT(id)::int FROM enrollments WHERE certificate_issued=TRUE)           AS total_completions
  `);

  const s = rows[0];
  return NextResponse.json({
    success: true,
    stats: {
      totalUsers:       s.total_users,
      activeUsers:      s.active_users,
      totalCourses:     s.total_courses,
      totalEnrollments: s.total_enrollments,
      totalCompletions: s.total_completions,
    },
  });
}
