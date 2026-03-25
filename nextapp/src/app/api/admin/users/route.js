import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  // Single query: users + aggregated stats + all enrollment details via JSON aggregation
  const { rows } = await query(`
    SELECT u.id, u.first_name, u.last_name, u.email, u.department, u.role,
           u.is_verified, u.is_active, u.last_login, u.created_at,
           COUNT(e.id)::int                                       AS total_enrollments,
           COUNT(CASE WHEN e.certificate_issued THEN 1 END)::int  AS completions,
           COALESCE(AVG(e.completion_percentage), 0)::int         AS avg_progress,
           COALESCE(JSON_AGG(
             JSON_BUILD_OBJECT(
               'id', e.id, 'status', e.status,
               'completion_percentage', e.completion_percentage,
               'certificate_issued', e.certificate_issued,
               'enrolled_at', e.enrolled_at,
               'course_id', c.id, 'course_title', c.title,
               'category', c.category, 'level', c.level
             ) ORDER BY e.enrolled_at DESC
           ) FILTER (WHERE e.id IS NOT NULL), '[]') AS enrollments
    FROM users u
    LEFT JOIN enrollments e ON u.id = e.user_id
    LEFT JOIN courses c ON e.course_id = c.id
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `);

  const users = rows.map(u => ({
    _id:        String(u.id),
    firstName:  u.first_name,
    lastName:   u.last_name,
    email:      u.email,
    department: u.department || '',
    role:       u.role,
    isVerified: u.is_verified,
    isActive:   u.is_active,
    lastLogin:  u.last_login,
    createdAt:  u.created_at,
    stats: {
      totalEnrollments: u.total_enrollments,
      completions:      u.completions,
      averageProgress:  u.avg_progress,
    },
    enrollments: u.enrollments.map(e => ({
      _id:                  String(e.id),
      status:               e.status,
      completionPercentage: e.completion_percentage,
      certificateIssued:    e.certificate_issued,
      enrolledAt:           e.enrolled_at,
      course: {
        _id:      String(e.course_id),
        title:    e.course_title,
        category: e.category,
        level:    e.level,
      },
    })),
  }));

  return NextResponse.json({ success: true, count: users.length, users });
}
