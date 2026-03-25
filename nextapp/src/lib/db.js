import { Pool } from 'pg';

// Reuse pool across hot reloads in dev
const globalForPg = globalThis;
if (!globalForPg._pgPool) {
  globalForPg._pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });
}
const pool = globalForPg._pgPool;

// Track init per process (survives hot reload via global flag)
if (!globalForPg._dbInitialized) globalForPg._dbInitialized = false;
if (!globalForPg._dbInitPromise)  globalForPg._dbInitPromise  = null;

export async function initDB() {
  if (globalForPg._dbInitialized) return;
  if (globalForPg._dbInitPromise)  return globalForPg._dbInitPromise;

  globalForPg._dbInitPromise = (async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        first_name  TEXT NOT NULL,
        last_name   TEXT NOT NULL,
        email       TEXT UNIQUE NOT NULL,
        password    TEXT NOT NULL,
        department  TEXT DEFAULT '',
        role        TEXT DEFAULT 'student',
        is_verified BOOLEAN DEFAULT FALSE,
        is_active   BOOLEAN DEFAULT TRUE,
        otp         TEXT,
        otp_expiry  TIMESTAMPTZ,
        last_login  TIMESTAMPTZ,
        created_at  TIMESTAMPTZ DEFAULT NOW(),
        updated_at  TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS courses (
        id               SERIAL PRIMARY KEY,
        title            TEXT NOT NULL,
        description      TEXT DEFAULT '',
        category         TEXT DEFAULT '',
        level            TEXT DEFAULT 'beginner',
        duration         TEXT DEFAULT '',
        price            NUMERIC DEFAULT 0,
        is_published     BOOLEAN DEFAULT TRUE,
        instructor_id    INTEGER REFERENCES users(id),
        enrollment_count INTEGER DEFAULT 0,
        documents        JSONB DEFAULT '[]',
        quiz             JSONB,
        tags             JSONB DEFAULT '[]',
        created_at       TIMESTAMPTZ DEFAULT NOW(),
        updated_at       TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS enrollments (
        id                    SERIAL PRIMARY KEY,
        user_id               INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        course_id             INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        status                TEXT DEFAULT 'active',
        completion_percentage INTEGER DEFAULT 0,
        documents_read        JSONB DEFAULT '[]',
        document_view_time    JSONB DEFAULT '[]',
        quiz_attempts         JSONB DEFAULT '[]',
        best_score            INTEGER DEFAULT 0,
        certificate_issued    BOOLEAN DEFAULT FALSE,
        certificate_issued_at TIMESTAMPTZ,
        completed_at          TIMESTAMPTZ,
        last_accessed_at      TIMESTAMPTZ,
        enrolled_at           TIMESTAMPTZ DEFAULT NOW(),
        updated_at            TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, course_id)
      );
      CREATE TABLE IF NOT EXISTS notifications (
        id         SERIAL PRIMARY KEY,
        user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type       TEXT DEFAULT 'general',
        title      TEXT NOT NULL,
        message    TEXT DEFAULT '',
        link       TEXT DEFAULT '',
        is_read    BOOLEAN DEFAULT FALSE,
        read_at    TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_enrollments_user_id   ON enrollments(user_id);
      CREATE INDEX IF NOT EXISTS idx_enrollments_course_id ON enrollments(course_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_unread  ON notifications(user_id, is_read) WHERE is_read = FALSE;
      CREATE INDEX IF NOT EXISTS idx_users_email           ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_role            ON users(role);
    `);
    globalForPg._dbInitialized = true;
  })();

  return globalForPg._dbInitPromise;
}

// Use pool.query directly — no manual connect/release needed
export async function query(text, params) {
  if (!globalForPg._dbInitialized) await initDB();
  return pool.query(text, params);
}
