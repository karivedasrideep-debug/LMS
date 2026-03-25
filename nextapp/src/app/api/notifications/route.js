import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

function serialize(n) {
  return {
    _id:       String(n.id),
    userId:    String(n.user_id),
    type:      n.type,
    title:     n.title,
    message:   n.message,
    link:      n.link,
    isRead:    n.is_read,
    readAt:    n.read_at,
    createdAt: n.created_at,
  };
}

export async function GET(req) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { rows } = await query(
    'SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50',
    [user.id]
  );

  const notifications = rows.map(serialize);
  const unreadCount = notifications.filter(n => !n.isRead).length;
  return NextResponse.json({ success: true, notifications, unreadCount });
}

export async function PUT(req) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  await query(
    'UPDATE notifications SET is_read=TRUE, read_at=NOW() WHERE user_id=$1 AND is_read=FALSE',
    [user.id]
  );

  return NextResponse.json({ success: true, message: 'All notifications marked as read' });
}
