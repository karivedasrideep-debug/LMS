import jwt from 'jsonwebtoken';
import { query } from './db';
import { NextResponse } from 'next/server';

const SECRET = process.env.JWT_SECRET || 'change-me-in-production';
const EXPIRE  = process.env.JWT_EXPIRE_DAYS ? `${process.env.JWT_EXPIRE_DAYS}d` : '7d';

// Simple in-memory user cache — avoids a DB hit on every API request
const userCache = new Map(); // token -> { user, exp }
const CACHE_TTL = 60 * 1000; // 1 minute

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, SECRET, { expiresIn: EXPIRE });
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

export function serializeUser(u) {
  return {
    _id:        String(u.id),
    firstName:  u.first_name,
    lastName:   u.last_name,
    email:      u.email,
    role:       u.role,
    department: u.department || '',
    isVerified: u.is_verified,
  };
}

/** Extract Bearer token from request headers */
function extractToken(req) {
  const auth = req.headers.get('authorization') || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

/** Middleware helper — returns { user } or NextResponse 401 */
export async function requireAuth(req) {
  const token = extractToken(req);
  if (!token) return { error: NextResponse.json({ message: 'Not authorized' }, { status: 401 }) };
  try {
    const payload = verifyToken(token);

    // Check cache first
    const cached = userCache.get(token);
    if (cached && cached.exp > Date.now()) return { user: cached.user };

    const { rows } = await query(
      'SELECT id, first_name, last_name, email, role, department, is_verified, is_active FROM users WHERE id=$1',
      [payload.sub]
    );
    const user = rows[0];
    if (!user || !user.is_active) return { error: NextResponse.json({ message: 'User not found or inactive' }, { status: 401 }) };

    // Cache the result
    userCache.set(token, { user, exp: Date.now() + CACHE_TTL });

    return { user };
  } catch {
    return { error: NextResponse.json({ message: 'Token invalid or expired' }, { status: 401 }) };
  }
}

/** Require admin role */
export async function requireAdmin(req) {
  const result = await requireAuth(req);
  if (result.error) return result;
  if (result.user.role !== 'admin') return { error: NextResponse.json({ message: 'Admin only' }, { status: 403 }) };
  return result;
}
