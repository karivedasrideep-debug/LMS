import { NextResponse } from 'next/server';
import { requireAuth, serializeUser } from '@/lib/auth';

export async function GET(req) {
  const { user, error } = await requireAuth(req);
  if (error) return error;
  return NextResponse.json({ success: true, user: serializeUser(user) });
}
