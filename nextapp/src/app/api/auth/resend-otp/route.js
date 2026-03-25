import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { sendOtpEmail } from '@/lib/email';

function genOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(req) {
  try {
    const { email: rawEmail } = await req.json();
    const email = rawEmail?.toLowerCase().trim();

    const { rows } = await query('SELECT id FROM users WHERE email=$1', [email]);
    if (!rows.length) return NextResponse.json({ message: 'User not found' }, { status: 404 });

    const otp = genOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await query('UPDATE users SET otp=$1, otp_expiry=$2 WHERE id=$3', [otp, otpExpiry, rows[0].id]);

    await sendOtpEmail(email, otp, 'verification');

    const resp = { success: true, message: 'OTP resent' };
    if (process.env.NODE_ENV === 'development') resp.otp = otp;
    return NextResponse.json(resp);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
