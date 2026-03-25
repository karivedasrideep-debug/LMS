import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth, requireAdmin } from '@/lib/auth';

function serialize(row) {
  return {
    _id:             String(row.id),
    title:           row.title,
    description:     row.description,
    category:        row.category,
    level:           row.level,
    duration:        row.duration,
    price:           row.price,
    isPublished:     row.is_published,
    enrollmentCount: row.enrollment_count,
    instructorId:    row.instructor_id ? String(row.instructor_id) : null,
    documents:       row.documents || [],
    quiz:            row.quiz || null,
    tags:            row.tags || [],
    createdAt:       row.created_at,
    updatedAt:       row.updated_at,
  };
}

export async function GET(req, { params }) {
  const { error } = await requireAuth(req);
  if (error) return error;
  const { id } = await params;
  const { rows } = await query('SELECT id,title,description,category,level,duration,price,is_published,enrollment_count,instructor_id,documents,quiz,tags,created_at,updated_at FROM courses WHERE id=$1', [id]);
  if (!rows.length) return NextResponse.json({ message: 'Course not found' }, { status: 404 });
  return NextResponse.json({ success: true, course: serialize(rows[0]) });
}

export async function PUT(req, { params }) {
  const { error } = await requireAdmin(req);
  if (error) return error;
  const { id } = await params;
  try {
    const data = await req.json();
    const { rows } = await query(
      `UPDATE courses SET title=$1,description=$2,category=$3,level=$4,duration=$5,price=$6,is_published=$7,updated_at=NOW()
       WHERE id=$8 RETURNING *`,
      [data.title, data.description, data.category, data.level, data.duration, data.price, data.isPublished !== false, id]
    );
    if (!rows.length) return NextResponse.json({ message: 'Course not found' }, { status: 404 });
    return NextResponse.json({ success: true, course: serialize(rows[0]) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { error } = await requireAdmin(req);
  if (error) return error;
  const { id } = await params;
  const { rows } = await query('DELETE FROM courses WHERE id=$1 RETURNING id', [id]);
  if (!rows.length) return NextResponse.json({ message: 'Course not found' }, { status: 404 });
  return NextResponse.json({ success: true, message: 'Course deleted' });
}
