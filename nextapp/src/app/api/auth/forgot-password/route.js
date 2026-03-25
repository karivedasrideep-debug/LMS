import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';

export async function POST(req) {
  try {
    const { email: rawEmail, newPassword } = await req.json();
    const email = rawEmail?.toLowerCase().trim();

    const { rows } = await query('SELECT id FROM users WHERE email=$1', [email]);
    if (!rows.length) return NextResponse.json({ message: 'User not found' }, { status: 404 });

    const hashed = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2', [hashed, rows[0].id]);

    return NextResponse.json({ success: true, message: 'Password reset successful' });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
