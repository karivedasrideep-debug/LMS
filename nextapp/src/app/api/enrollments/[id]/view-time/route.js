import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function POST(req, { params }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { id } = await params;
  const { documentId, seconds } = await req.json();

  const { rows } = await query('SELECT document_view_time FROM enrollments WHERE id=$1 AND user_id=$2', [id, user.id]);
  if (!rows.length) return NextResponse.json({ message: 'Enrollment not found' }, { status: 404 });

  const viewTime = Array.isArray(rows[0].document_view_time) ? rows[0].document_view_time : [];
  const docIdStr = String(documentId);
  const existing = viewTime.find(v => String(v.documentId) === docIdStr);
  if (existing) {
    existing.seconds = (existing.seconds || 0) + seconds;
  } else {
    viewTime.push({ documentId: docIdStr, seconds });
  }

  await query(
    'UPDATE enrollments SET document_view_time=$1, last_accessed_at=NOW(), updated_at=NOW() WHERE id=$2',
    [JSON.stringify(viewTime), id]
  );

  return NextResponse.json({ success: true });
}
