import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req, { params }) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  const { id } = await params;
  const { rows } = await query('SELECT * FROM users WHERE id=$1', [id]);
  if (!rows.length) return NextResponse.json({ message: 'User not found' }, { status: 404 });

  const u = rows[0];
  const { rows: enrollments } = await query(`
    SELECT e.*, c.title, c.category, c.level
    FROM enrollments e JOIN courses c ON e.course_id=c.id
    WHERE e.user_id=$1 ORDER BY e.enrolled_at DESC
  `, [id]);

  return NextResponse.json({
    success: true,
    user: {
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
    },
    enrollments: enrollments.map(e => ({
      _id:                  String(e.id),
      courseTitle:          e.title,
      category:             e.category,
      level:                e.level,
      status:               e.status,
      completionPercentage: e.completion_percentage,
      certificateIssued:    e.certificate_issued,
      enrolledAt:           e.enrolled_at,
    })),
  });
}

export async function PUT(req, { params }) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  const { id } = await params;
  const { isActive, role } = await req.json();

  const updates = [];
  const vals = [];
  let i = 1;
  if (isActive !== undefined) { updates.push(`is_active=$${i++}`); vals.push(isActive); }
  if (role !== undefined)     { updates.push(`role=$${i++}`);      vals.push(role); }
  if (!updates.length) return NextResponse.json({ message: 'Nothing to update' }, { status: 400 });

  updates.push(`updated_at=NOW()`);
  vals.push(id);
  const { rows } = await query(`UPDATE users SET ${updates.join(',')} WHERE id=$${i} RETURNING *`, vals);
  if (!rows.length) return NextResponse.json({ message: 'User not found' }, { status: 404 });

  return NextResponse.json({ success: true });
}
