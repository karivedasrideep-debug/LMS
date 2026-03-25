import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { serializeEnrollment } from '@/lib/enrollmentHelpers';

export async function GET(req) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  const { rows } = await query(`
    SELECT e.*,
      c.id as c_id, c.title, c.description, c.category, c.level, c.duration, c.price,
      c.is_published, c.enrollment_count, c.instructor_id, c.documents, c.quiz, c.tags,
      c.created_at as c_created, c.updated_at as c_updated
    FROM enrollments e JOIN courses c ON e.course_id=c.id
    WHERE e.user_id=$1 ORDER BY e.enrolled_at DESC
  `, [user.id]);

  const enrollments = rows.map(row => {
    const courseData = {
      id: row.c_id, title: row.title, description: row.description, category: row.category,
      level: row.level, duration: row.duration, price: row.price, is_published: row.is_published,
      enrollment_count: row.enrollment_count, instructor_id: row.instructor_id,
      documents: row.documents, quiz: row.quiz, tags: row.tags,
      created_at: row.c_created, updated_at: row.c_updated,
    };
    const enrollRow = { ...row };
    ['c_id','title','description','category','level','duration','price','is_published',
     'enrollment_count','instructor_id','documents','quiz','tags','c_created','c_updated'].forEach(k => delete enrollRow[k]);
    return serializeEnrollment(enrollRow, courseData);
  });

  return NextResponse.json({ success: true, count: enrollments.length, enrollments });
}
