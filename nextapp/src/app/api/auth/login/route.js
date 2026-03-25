import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { signToken, serializeUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const { email: rawEmail, password } = await req.json();
    const email = rawEmail?.toLowerCase().trim();

    const { rows } = await query('SELECT * FROM users WHERE email=$1', [email]);
    const user = rows[0];
    if (!user) return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    if (!user.is_verified) return NextResponse.json({ message: 'Please verify your email first', requiresVerification: true }, { status: 401 });
    if (!user.is_active) return NextResponse.json({ message: 'Account is inactive' }, { status: 401 });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });

    await query('UPDATE users SET last_login=NOW() WHERE id=$1', [user.id]);

    const token = signToken(user.id);
    return NextResponse.json({ success: true, token, user: serializeUser(user) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
