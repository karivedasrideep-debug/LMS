import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function PUT(req, { params }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { id } = await params;
  const { rows } = await query(
    'UPDATE notifications SET is_read=TRUE, read_at=NOW() WHERE id=$1 AND user_id=$2 RETURNING *',
    [id, user.id]
  );

  if (!rows.length) return NextResponse.json({ message: 'Notification not found' }, { status: 404 });

  const n = rows[0];
  return NextResponse.json({
    success: true,
    notification: {
      _id: String(n.id), type: n.type, title: n.title, message: n.message,
      link: n.link, isRead: n.is_read, readAt: n.read_at, createdAt: n.created_at,
    },
  });
}
