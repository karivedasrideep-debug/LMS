import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { signToken, serializeUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const { email: rawEmail, otp } = await req.json();
    const email = rawEmail?.toLowerCase().trim();

    const { rows } = await query('SELECT * FROM users WHERE email=$1', [email]);
    const user = rows[0];
    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 404 });
    if (user.is_verified) return NextResponse.json({ message: 'Already verified' }, { status: 400 });
    if (user.otp !== String(otp).trim()) return NextResponse.json({ message: 'Invalid OTP' }, { status: 400 });
    if (new Date() > new Date(user.otp_expiry)) return NextResponse.json({ message: 'OTP expired' }, { status: 400 });

    await query('UPDATE users SET is_verified=TRUE, otp=NULL, otp_expiry=NULL WHERE id=$1', [user.id]);
    user.is_verified = true;

    const token = signToken(user.id);
    return NextResponse.json({ success: true, token, user: serializeUser(user) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
