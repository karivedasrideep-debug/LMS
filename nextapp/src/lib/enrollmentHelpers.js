export function serializeCourse(c) {
  return {
    _id:             String(c.id),
    title:           c.title,
    description:     c.description || '',
    category:        c.category || '',
    level:           c.level || 'beginner',
    duration:        c.duration || '',
    price:           Number(c.price) || 0,
    isPublished:     c.is_published,
    instructorId:    c.instructor_id ? String(c.instructor_id) : null,
    enrollmentCount: c.enrollment_count || 0,
    documents:       Array.isArray(c.documents) ? c.documents : (c.documents || []),
    quiz:            c.quiz || null,
    tags:            Array.isArray(c.tags) ? c.tags : (c.tags || []),
    createdAt:       c.created_at,
    updatedAt:       c.updated_at,
  };
}

export function serializeEnrollment(e, course) {
  return {
    _id:                  String(e.id),
    userId:               String(e.user_id),
    courseId:             String(e.course_id),
    course:               course ? serializeCourse(course) : null,
    status:               e.status || 'active',
    completionPercentage: e.completion_percentage || 0,
    documentsRead:        Array.isArray(e.documents_read) ? e.documents_read : (e.documents_read || []),
    documentViewTime:     Array.isArray(e.document_view_time) ? e.document_view_time : (e.document_view_time || []),
    quizAttempts:         Array.isArray(e.quiz_attempts) ? e.quiz_attempts : (e.quiz_attempts || []),
    bestScore:            e.best_score || 0,
    certificateIssued:    e.certificate_issued || false,
    certificateIssuedAt:  e.certificate_issued_at || null,
    completedAt:          e.completed_at || null,
    lastAccessedAt:       e.last_accessed_at || null,
    enrolledAt:           e.enrolled_at,
    updatedAt:            e.updated_at,
  };
}
