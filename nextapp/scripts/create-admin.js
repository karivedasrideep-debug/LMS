// Run with: node scripts/create-admin.js
// Requires DATABASE_URL in .env.local

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  const email = 'admin@arohak.com';
  const password = 'Admin@123';
  const hash = await bcrypt.hash(password, 12);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, department TEXT DEFAULT '',
      role TEXT DEFAULT 'student', is_verified BOOLEAN DEFAULT FALSE,
      is_active BOOLEAN DEFAULT TRUE, otp TEXT, otp_expiry TIMESTAMPTZ,
      last_login TIMESTAMPTZ, created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  const { rows } = await pool.query(
    `INSERT INTO users (first_name, last_name, email, password, role, is_verified)
     VALUES ($1,$2,$3,$4,'admin',TRUE)
     ON CONFLICT (email) DO UPDATE SET password=$4, role='admin', is_verified=TRUE
     RETURNING id, email, role`,
    ['Admin', 'User', email, hash]
  );

  console.log('Admin created/updated:', rows[0]);
  await pool.end();
}

main().catch(e => { console.error(e); process.exit(1); });
