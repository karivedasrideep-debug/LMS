import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth, serializeUser } from '@/lib/auth';

export async function GET(req, { params }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { id } = await params;
  // Users can only fetch their own profile (admins can fetch any)
  if (String(user.id) !== String(id) && user.role !== 'admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const { rows } = await query('SELECT * FROM users WHERE id=$1', [id]);
  if (!rows.length) return NextResponse.json({ message: 'User not found' }, { status: 404 });

  return NextResponse.json({ success: true, user: serializeUser(rows[0]) });
}

export async function PUT(req, { params }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { id } = await params;
  if (String(user.id) !== String(id) && user.role !== 'admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const { firstName, lastName, department } = await req.json();

  const updates = [];
  const vals = [];
  let i = 1;
  if (firstName)  { updates.push(`first_name=$${i++}`);  vals.push(firstName); }
  if (lastName)   { updates.push(`last_name=$${i++}`);   vals.push(lastName); }
  if (department !== undefined) { updates.push(`department=$${i++}`); vals.push(department); }
  if (!updates.length) return NextResponse.json({ message: 'Nothing to update' }, { status: 400 });

  updates.push(`updated_at=NOW()`);
  vals.push(id);
  const { rows } = await query(`UPDATE users SET ${updates.join(',')} WHERE id=$${i} RETURNING *`, vals);
  if (!rows.length) return NextResponse.json({ message: 'User not found' }, { status: 404 });

  return NextResponse.json({ success: true, user: serializeUser(rows[0]) });
}
