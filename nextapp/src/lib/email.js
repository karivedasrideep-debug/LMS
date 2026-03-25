import nodemailer from 'nodemailer';

export async function sendOtpEmail(email, otp, type = 'verification') {
  if (process.env.NODE_ENV === 'development' || !process.env.SMTP_HOST) {
    console.log('\n' + '='.repeat(50));
    console.log('  📧 OTP EMAIL (Development Mode)');
    console.log('='.repeat(50));
    console.log(`  To: ${email}`);
    console.log(`  Type: ${type}`);
    console.log(`  YOUR OTP CODE: ${otp}`);
    console.log('='.repeat(50) + '\n');
    return true;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const subject = type === 'verification'
    ? 'Verify Your Email - Arohak LMS'
    : 'Reset Your Password - Arohak LMS';

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
      <h2 style="color:#8b0000;">${type === 'verification' ? 'Email Verification' : 'Password Reset'}</h2>
      <p>Your OTP code is:</p>
      <div style="background:#f3f4f6;padding:20px;text-align:center;font-size:32px;
                  font-weight:bold;letter-spacing:5px;margin:20px 0;">${otp}</div>
      <p style="color:#6b7280;">Expires in 10 minutes.</p>
    </div>`;

  try {
    await transporter.sendMail({ from: process.env.SMTP_USER, to: email, subject, html });
    return true;
  } catch (e) {
    console.error('Email error:', e);
    return false;
  }
}
