import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function PUT(req, { params }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { id } = await params;
  if (String(user.id) !== String(id)) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const { currentPassword, newPassword } = await req.json();
  if (!newPassword || newPassword.length < 6) {
    return NextResponse.json({ message: 'Password must be at least 6 characters' }, { status: 400 });
  }

  const { rows } = await query('SELECT password FROM users WHERE id=$1', [id]);
  if (!rows.length) return NextResponse.json({ message: 'User not found' }, { status: 404 });

  const valid = await bcrypt.compare(currentPassword, rows[0].password);
  if (!valid) return NextResponse.json({ message: 'Current password is incorrect' }, { status: 400 });

  const hashed = await bcrypt.hash(newPassword, 10);
  await query('UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2', [hashed, id]);

  return NextResponse.json({ success: true, message: 'Password updated successfully' });
}
