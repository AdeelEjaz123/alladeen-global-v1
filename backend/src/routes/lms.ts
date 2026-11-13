import { Router } from 'express';
import { asyncHandler, routeUuid } from '../http.js';
import { authenticatedUser } from '../auth.js';
import { inUserTransaction } from '../db.js';
import { ApiError } from '../errors.js';
import { assignmentSubmitBody, enrollmentProgressBody, parsedBody } from '../validation.js';

export const lmsRouter = Router();

// 1. Course Catalogue (Public Browse of Published Courses)
lmsRouter.get('/catalog', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;
  const category = typeof request.query.category === 'string' ? request.query.category.trim() : undefined;

  const catalog = await inUserTransaction(user.id, async (client) => {
    const conditions: string[] = ["c.status = 'published'", 'c.is_active = true'];
    const values: unknown[] = [];

    if (category && category !== 'all') {
      values.push(category);
      conditions.push(`c.category = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(c.title ilike $${idx} or c.description ilike $${idx} or c.instructor_name ilike $${idx})`);
    }

    const where = `where ${conditions.join(' and ')}`;
    const query = `
      select
        c.*,
        coalesce(ip.institution_name, 'Accredited Partner') as institution_name,
        coalesce(ip.city, c.location) as institution_city,
        coalesce(ip.country, '') as institution_country,
        (
          select count(*)::int from course_lessons cl where cl.course_id = c.id
        ) as lessons_count,
        (
          select count(*)::int from course_enrollments ce where ce.course_id = c.id
        ) as enrolled_count
      from courses c
      left join institution_profiles ip on ip.user_id = c.institution_id
      ${where}
      order by c.created_at desc
    `;

    const { rows } = await client.query(query, values);
    return rows;
  });
  response.json(catalog);
}));

// 2. Course Public Detail
lmsRouter.get('/courses/:courseId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const courseId = routeUuid(request.params.courseId);

  const course = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query(
      `select c.*,
              coalesce(ip.institution_name, 'Accredited Partner') as institution_name,
              coalesce(ip.description, '') as institution_description,
              coalesce(ip.website, '') as institution_website
       from courses c
       left join institution_profiles ip on ip.user_id = c.institution_id
       where c.id = $1 and c.status = 'published'`,
      [courseId],
    );
    if (!rows[0]) throw new ApiError(404, 'Course not found or not published.');

    // Syllabus preview (lesson titles only)
    const lessons = await client.query(
      `select id, lesson_order, title, lesson_type, duration_minutes
       from course_lessons where course_id = $1 order by lesson_order asc`,
      [courseId],
    );

    // Check if user is already enrolled
    const enrollment = await client.query(
      `select id, status, progress_percent from course_enrollments where course_id = $1 and learner_id = $2`,
      [courseId, user.id],
    );

    return {
      ...rows[0],
      lessons: lessons.rows,
      userEnrollment: enrollment.rows[0] ?? null,
    };
  });
  response.json(course);
}));

// 3. Learner's Own Enrolled Courses
lmsRouter.get('/my-enrollments', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);

  const enrollments = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query(
      `select
        ce.id as enrollment_id,
        ce.course_id,
        ce.status,
        ce.progress_percent,
        ce.enrolled_at,
        ce.certificate_issued_at,
        ce.certificate_code,
        ce.instructor_feedback,
        c.title as course_title,
        c.category as course_category,
        c.duration as course_duration,
        c.instructor_name,
        c.schedule as course_schedule,
        c.delivery_mode,
        c.certificate_info,
        coalesce(ip.institution_name, 'Accredited Partner') as institution_name,
        (
          select count(*)::int from course_lessons cl where cl.course_id = c.id
        ) as total_lessons
       from course_enrollments ce
       join courses c on c.id = ce.course_id
       left join institution_profiles ip on ip.user_id = c.institution_id
       where ce.learner_id = $1
       order by ce.enrolled_at desc`,
      [user.id],
    );
    return rows;
  });
  response.json(enrollments);
}));

// 4. Enroll in a Course
lmsRouter.post('/courses/:courseId/enroll', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const courseId = routeUuid(request.params.courseId);

  const enrollment = await inUserTransaction(user.id, async (client) => {
    // 1. Verify course is published
    const courseRes = await client.query<{
      id: string;
      title: string;
      capacity: number;
      fee_information: string;
      is_sample: boolean;
      is_paid: boolean;
    }>(
      `select id, title, capacity, fee_information, is_sample, is_paid
       from courses where id = $1 and status = 'published' and is_active = true`,
      [courseId],
    );
    const course = courseRes.rows[0];
    if (!course) {
      throw new ApiError(404, 'This course is not available for enrollment.');
    }

    // 2. Reject enrollment in sample/demo courses
    if (course.is_sample) {
      throw new ApiError(
        400,
        'This is an illustrative demonstration course and does not accept live learner enrollments.',
      );
    }

    // 3. Verify course is free/sponsored (payment handling for paid courses is unfinalized)
    const feeLower = (course.fee_information || '').toLowerCase().trim();
    const isFreeOrSponsored =
      !course.is_paid &&
      (feeLower.includes('free') ||
        feeLower.includes('sponsored') ||
        feeLower.includes('grant') ||
        feeLower.includes('scholarship') ||
        feeLower === '');

    if (!isFreeOrSponsored) {
      throw new ApiError(
        400,
        'Direct online enrollment is unavailable because course payment processing is not yet configured. Please contact the training institution directly to arrange admission and fee payment.',
      );
    }

    // 4. Check duplicate enrollment
    const existing = await client.query(
      `select id from course_enrollments where course_id = $1 and learner_id = $2`,
      [courseId, user.id],
    );
    if (existing.rowCount) {
      throw new ApiError(409, 'You are already enrolled in this course.');
    }

    // 5. Insert enrollment
    const { rows } = await client.query(
      `insert into course_enrollments (course_id, learner_id, status, progress_percent)
       values ($1, $2, 'enrolled', 0)
       returning *`,
      [courseId, user.id],
    );

    return rows[0];
  });
  response.status(201).json(enrollment);
}));

// 5. Learner Classroom View (Lessons, Videos, PDFs, Quizzes, Attendance)
lmsRouter.get('/enrollments/:enrollmentId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const enrollmentId = routeUuid(request.params.enrollmentId);

  const classroom = await inUserTransaction(user.id, async (client) => {
    // Ensure enrollment belongs to this learner
    const enrollRes = await client.query(
      `select ce.*, c.title as course_title, c.category, c.instructor_name, c.certificate_info,
              coalesce(ip.institution_name, 'Accredited Partner') as institution_name
       from course_enrollments ce
       join courses c on c.id = ce.course_id
       left join institution_profiles ip on ip.user_id = c.institution_id
       where ce.id = $1 and ce.learner_id = $2`,
      [enrollmentId, user.id],
    );
    const enrollment = enrollRes.rows[0];
    if (!enrollment) throw new ApiError(404, 'Enrollment record not found.');

    // Fetch lessons for the course
    const lessonsRes = await client.query(
      `select id, lesson_order, title, lesson_type, content_url, duration_minutes, description
       from course_lessons where course_id = $1 order by lesson_order asc`,
      [enrollment.course_id],
    );

    return {
      enrollment,
      lessons: lessonsRes.rows,
    };
  });
  response.json(classroom);
}));

// 6. Mark Lesson Complete & Update Progress
lmsRouter.post('/enrollments/:enrollmentId/progress', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const enrollmentId = routeUuid(request.params.enrollmentId);
  const input = parsedBody(enrollmentProgressBody, request.body);

  const result = await inUserTransaction(user.id, async (client) => {
    const enrollRes = await client.query(
      `select id, course_id, completed_lesson_ids, status from course_enrollments
       where id = $1 and learner_id = $2 for update`,
      [enrollmentId, user.id],
    );
    const enrollment = enrollRes.rows[0];
    if (!enrollment) throw new ApiError(404, 'Enrollment not found.');

    // Total lessons count
    const totalLessonsRes = await client.query<{ count: number }>(
      `select count(*)::int as count from course_lessons where course_id = $1`,
      [enrollment.course_id],
    );
    const totalLessons = totalLessonsRes.rows[0]?.count || 1;

    let completedIds: string[] = enrollment.completed_lesson_ids || [];
    if (!completedIds.includes(input.completed_lesson_id)) {
      completedIds = [...completedIds, input.completed_lesson_id];
    }

    const progress = Math.min(100, Math.round((completedIds.length / totalLessons) * 100));
    const nextStatus = progress === 100 ? 'completed' : 'in_progress';

    // Note: Certificate issuance is intentionally decoupled from progress completion.
    // Official certificates are only awarded upon instructor/Admin review.
    const { rows } = await client.query(
      `update course_enrollments set
        completed_lesson_ids = $1,
        progress_percent = $2,
        status = $3,
        updated_at = now()
       where id = $4
       returning *`,
      [completedIds, progress, nextStatus, enrollmentId],
    );

    return rows[0];
  });
  response.json(result);
}));

// 7. Submit Assignment
lmsRouter.post('/enrollments/:enrollmentId/assignment', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const enrollmentId = routeUuid(request.params.enrollmentId);
  const input = parsedBody(assignmentSubmitBody, request.body);

  const result = await inUserTransaction(user.id, async (client) => {
    const enrollRes = await client.query(
      `select id, assignment_submissions from course_enrollments
       where id = $1 and learner_id = $2 for update`,
      [enrollmentId, user.id],
    );
    const enrollment = enrollRes.rows[0];
    if (!enrollment) throw new ApiError(404, 'Enrollment not found.');

    const submissions = Array.isArray(enrollment.assignment_submissions)
      ? enrollment.assignment_submissions
      : [];
    const newSubmission = {
      submitted_at: new Date().toISOString(),
      text: input.submission_text,
    };

    const { rows } = await client.query(
      `update course_enrollments set
        assignment_submissions = $1::jsonb,
        updated_at = now()
       where id = $2
       returning *`,
      [JSON.stringify([...submissions, newSubmission]), enrollmentId],
    );

    return rows[0];
  });
  response.json(result);
}));

