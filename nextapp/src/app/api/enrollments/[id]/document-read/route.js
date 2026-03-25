import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function PUT(req, { params }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { id } = await params;
  const { documentId } = await req.json();

  const { rows } = await query('SELECT e.*, c.documents FROM enrollments e JOIN courses c ON e.course_id=c.id WHERE e.id=$1 AND e.user_id=$2', [id, user.id]);
  if (!rows.length) return NextResponse.json({ message: 'Enrollment not found' }, { status: 404 });

  const enrollment = rows[0];
  const docsRead = Array.isArray(enrollment.documents_read) ? enrollment.documents_read : [];

  const docIdStr = String(documentId);
  if (!docsRead.map(String).includes(docIdStr)) {
    docsRead.push(docIdStr);
  }

  const totalDocs = enrollment.documents?.length || 0;
  const completion = totalDocs > 0 ? Math.round((docsRead.length / totalDocs) * 100) : 0;

  const { rows: updated } = await query(
    'UPDATE enrollments SET documents_read=$1, completion_percentage=$2, updated_at=NOW() WHERE id=$3 RETURNING *',
    [JSON.stringify(docsRead), completion, id]
  );

  return NextResponse.json({ success: true, enrollment: updated[0] });
}
