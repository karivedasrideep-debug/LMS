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

export async function GET(req) {
  const { error } = await requireAuth(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const conditions = ['is_published = TRUE'];
  const vals = [];
  let i = 1;

  const category = searchParams.get('category');
  const level    = searchParams.get('level');
  const search   = searchParams.get('search');

  if (category) { conditions.push('category=$' + i++); vals.push(category); }
  if (level)    { conditions.push('level=$' + i++);    vals.push(level); }
  if (search) {
    conditions.push('(title ILIKE $' + i + ' OR description ILIKE $' + (i + 1) + ')');
    vals.push('%' + search + '%', '%' + search + '%');
    i += 2;
  }

  const { rows } = await query(
    `SELECT id, title, description, category, level, duration, price, is_published,
            enrollment_count, instructor_id, tags, created_at, updated_at
     FROM courses WHERE ` + conditions.join(' AND ') + ' ORDER BY created_at DESC',
    vals
  );
  // Return courses without heavy documents/quiz data for listing
  return NextResponse.json({ success: true, count: rows.length, courses: rows.map(r => ({
    _id:             String(r.id),
    title:           r.title,
    description:     r.description,
    category:        r.category,
    level:           r.level,
    duration:        r.duration,
    price:           r.price,
    isPublished:     r.is_published,
    enrollmentCount: r.enrollment_count,
    instructorId:    r.instructor_id ? String(r.instructor_id) : null,
    tags:            r.tags || [],
    createdAt:       r.created_at,
    updatedAt:       r.updated_at,
  })) });
}

export async function POST(req) {
  const { user, error } = await requireAdmin(req);
  if (error) return error;

  try {
    const data = await req.json();
    const { rows } = await query(
      `INSERT INTO courses (title,description,category,level,duration,price,is_published,instructor_id,documents,quiz,tags)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [data.title, data.description, data.category, data.level || 'beginner',
       data.duration || '', data.price || 0, data.isPublished !== false,
       user.id, JSON.stringify(data.documents || []),
       data.quiz ? JSON.stringify(data.quiz) : null,
       JSON.stringify(data.tags || [])]
    );
    return NextResponse.json({ success: true, course: serialize(rows[0]) }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
