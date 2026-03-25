import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { sendOtpEmail } from '@/lib/email';

const ALLOWED_DOMAIN = process.env.ALLOWED_EMAIL_DOMAIN || 'arohak.com';

function genOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(req) {
  try {
    const { firstName, lastName, email: rawEmail, password, department } = await req.json();
    const email = rawEmail?.toLowerCase().trim();

    if (!email?.endsWith(`@${ALLOWED_DOMAIN}`)) {
      return NextResponse.json({ message: `Only @${ALLOWED_DOMAIN} emails are allowed` }, { status: 403 });
    }

    const existing = await query('SELECT id FROM users WHERE email=$1', [email]);
    if (existing.rows.length) {
      return NextResponse.json({ message: 'User already exists' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const otp = genOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    const { rows } = await query(
      `INSERT INTO users (first_name, last_name, email, password, department, otp, otp_expiry)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [firstName?.trim(), lastName?.trim(), email, hashed, department?.trim() || '', otp, otpExpiry]
    );

    await sendOtpEmail(email, otp, 'verification');

    const resp = { success: true, message: 'Registration successful. Verify your email.', userId: String(rows[0].id), email };
    if (process.env.NODE_ENV === 'development') resp.otp = otp;
    return NextResponse.json(resp, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
