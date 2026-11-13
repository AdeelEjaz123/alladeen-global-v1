import { Router } from 'express';
import type { PoolClient } from 'pg';
import { asyncHandler, routeUuid } from '../http.js';
import { authenticatedUser } from '../auth.js';
import { inUserTransaction } from '../db.js';
import { ApiError } from '../errors.js';
import {
  courseBody,
  courseLessonBody,
  institutionProfileBody,
  parsedBody,
} from '../validation.js';

type JsonRecord = Record<string, unknown>;

// Verify that the authenticated user has an Admin-approved Training Institution role
export async function assertApprovedInstitution(client: PoolClient, userId: string): Promise<void> {
  const { rowCount } = await client.query(
    `select user_id from additional_role_grants where user_id = $1 and role_type = 'training_institution'`,
    [userId],
  );
  if (!rowCount) {
    throw new ApiError(403, 'Training Institution authorization is required. You must have an Admin-approved Training Institution role to access this portal.');
  }
}

export const institutionRouter = Router();

// 1. Get Institution status and profile
institutionRouter.get('/me', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const grantRes = await client.query<{ approved_at: string }>(
      `select approved_at from additional_role_grants where user_id = $1 and role_type = 'training_institution'`,
      [user.id],
    );

    const profileRes = await client.query(
      `select user_id, institution_name, institution_type, registration_number,
              description, website, country, city, address, contact_email,
              contact_phone, contact_person, logo_url, created_at, updated_at
       from institution_profiles where user_id = $1`,
      [user.id],
    );

    let profile = profileRes.rows[0];

    // If profile not yet created, prefill from their approved role request form_data
    if (!profile) {
      const requestRes = await client.query<{ form_data: JsonRecord }>(
        `select form_data from additional_role_requests
         where applicant_id = $1 and role_type = 'training_institution' and status = 'approved'
         order by reviewed_at desc limit 1`,
        [user.id],
      );
      const fd = requestRes.rows[0]?.form_data ?? {};
      profile = {
        user_id: user.id,
        institution_name: (fd.institution_name as string) || '',
        institution_type: (fd.institution_type as string) || 'Vocational Institute',
        registration_number: (fd.registration_details as string) || '',
        description: (fd.description as string) || '',
        website: (fd.website as string) || '',
        country: (fd.country as string) || '',
        city: (fd.city as string) || '',
        address: '',
        contact_email: (fd.contact_email as string) || user.email || '',
        contact_phone: (fd.contact_phone as string) || '',
        contact_person: (fd.contact_person as string) || '',
        logo_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }

    return {
      isApprovedInstitution: true,
      institutionId: user.id,
      email: user.email ?? '',
      approvedAt: grantRes.rows[0]?.approved_at ?? null,
      profile,
    };
  });
  response.json(result);
}));

// 2. Update Institution Profile
institutionRouter.put('/profile', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const input = parsedBody(institutionProfileBody, request.body);

  const updated = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const { rows } = await client.query(
      `insert into institution_profiles (
        user_id, institution_name, institution_type, registration_number,
        description, website, country, city, address, contact_email,
        contact_phone, contact_person, logo_url, updated_at
      ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, now())
      on conflict (user_id) do update set
        institution_name = excluded.institution_name,
        institution_type = excluded.institution_type,
        registration_number = excluded.registration_number,
        description = excluded.description,
        website = excluded.website,
        country = excluded.country,
        city = excluded.city,
        address = excluded.address,
        contact_email = excluded.contact_email,
        contact_phone = excluded.contact_phone,
        contact_person = excluded.contact_person,
        logo_url = excluded.logo_url,
        updated_at = now()
      returning *`,
      [
        user.id,
        input.institution_name,
        input.institution_type,
        input.registration_number || null,
        input.description || null,
        input.website || null,
        input.country,
        input.city,
        input.address || null,
        input.contact_email,
        input.contact_phone,
        input.contact_person,
        input.logo_url || null,
      ],
    );

    return rows[0];
  });
  response.json(updated);
}));

// 3. Institution Overview & Metrics
institutionRouter.get('/overview', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const overview = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const metricsRes = await client.query<{
      total_courses: number;
      published_courses: number;
      pending_courses: number;
      draft_courses: number;
      total_learners: number;
      active_learners: number;
      graduated_learners: number;
    }>(
      `select
        (select count(*)::int from courses where institution_id = $1) as total_courses,
        (select count(*)::int from courses where institution_id = $1 and status = 'published') as published_courses,
        (select count(*)::int from courses where institution_id = $1 and status = 'pending_approval') as pending_courses,
        (select count(*)::int from courses where institution_id = $1 and status = 'draft') as draft_courses,
        (
          select count(*)::int
          from course_enrollments ce
          join courses c on c.id = ce.course_id
          where c.institution_id = $1
        ) as total_learners,
        (
          select count(*)::int
          from course_enrollments ce
          join courses c on c.id = ce.course_id
          where c.institution_id = $1 and ce.status in ('enrolled', 'in_progress')
        ) as active_learners,
        (
          select count(*)::int
          from course_enrollments ce
          join courses c on c.id = ce.course_id
          where c.institution_id = $1 and ce.status = 'completed'
        ) as graduated_learners
      `,
      [user.id],
    );

    const recentEnrollmentsRes = await client.query(
      `select
        ce.id as enrollment_id,
        ce.course_id,
        ce.learner_id,
        ce.status,
        ce.progress_percent,
        ce.enrolled_at,
        c.title as course_title,
        coalesce(jsp.profile_data->'personal'->>'full_name', 'Learner') as learner_name,
        coalesce(jsp.profile_data->'contact'->>'email', '') as learner_email,
        jsp.review_status as learner_verification_status
       from course_enrollments ce
       join courses c on c.id = ce.course_id
       left join job_seeker_profiles jsp on jsp.user_id = ce.learner_id
       where c.institution_id = $1
       order by ce.enrolled_at desc
       limit 6`,
      [user.id],
    );

    return {
      metrics: metricsRes.rows[0],
      recentEnrollments: recentEnrollmentsRes.rows,
    };
  });
  response.json(overview);
}));

// 4. List Institution's Courses
institutionRouter.get('/courses', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;

  const courses = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const conditions: string[] = ['c.institution_id = $1'];
    const values: unknown[] = [user.id];

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`c.status = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(c.title ilike $${idx} or c.category ilike $${idx} or c.instructor_name ilike $${idx})`);
    }

    const where = `where ${conditions.join(' and ')}`;
    const query = `
      select
        c.*,
        (
          select count(*)::int from course_enrollments ce where ce.course_id = c.id
        ) as enrolled_count,
        (
          select count(*)::int from course_lessons cl where cl.course_id = c.id
        ) as lessons_count
      from courses c
      ${where}
      order by c.updated_at desc
    `;

    const { rows } = await client.query(query, values);
    return rows;
  });
  response.json(courses);
}));

// 5. Get Course Details with Lessons
institutionRouter.get('/courses/:courseId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const courseId = routeUuid(request.params.courseId);

  const course = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const courseRes = await client.query(
      `select * from courses where id = $1 and institution_id = $2`,
      [courseId, user.id],
    );
    if (!courseRes.rows[0]) throw new ApiError(404, 'Course not found.');

    const lessonsRes = await client.query(
      `select * from course_lessons where course_id = $1 order by lesson_order asc`,
      [courseId],
    );

    return {
      ...courseRes.rows[0],
      lessons: lessonsRes.rows,
    };
  });
  response.json(course);
}));

// 6. Create Course (Draft or Submit for Moderation)
institutionRouter.post('/courses', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const input = parsedBody(courseBody, request.body);

  const created = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const { rows } = await client.query(
      `insert into courses (
        institution_id, title, category, description, skill_outcomes,
        duration, instructor_name, schedule, delivery_mode, location,
        fee_information, eligibility, capacity, start_date, certificate_info,
        status, is_active, moderation_note, updated_at
      ) values (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15,
        $16, case when $16 = 'published' then true else false end, null, now()
      ) returning *`,
      [
        user.id,
        input.title,
        input.category,
        input.description,
        input.skill_outcomes,
        input.duration,
        input.instructor_name,
        input.schedule,
        input.delivery_mode,
        input.location || null,
        input.fee_information,
        input.eligibility || null,
        input.capacity,
        input.start_date || null,
        input.certificate_info,
        input.status,
      ],
    );

    return rows[0];
  });
  response.status(201).json(created);
}));

// 7. Update Course (Respect moderation)
institutionRouter.put('/courses/:courseId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const courseId = routeUuid(request.params.courseId);
  const input = parsedBody(courseBody, request.body);

  const updated = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const existingRes = await client.query(
      `select id, status, title, fee_information, schedule from courses where id = $1 and institution_id = $2 for update`,
      [courseId, user.id],
    );
    const existing = existingRes.rows[0];
    if (!existing) throw new ApiError(404, 'Course not found.');

    let nextStatus: string = input.status;
    let moderationNote: string | null = null;
    if (existing.status === 'published') {
      const significantChange =
        existing.title !== input.title ||
        existing.fee_information !== input.fee_information ||
        existing.schedule !== input.schedule;

      if (significantChange) {
        nextStatus = 'pending_approval';
        moderationNote = 'Re-moderation required due to significant updates to course title, fee, or schedule.';
      } else {
        nextStatus = 'published';
      }
    }

    const { rows } = await client.query(
      `update courses set
        title = $1,
        category = $2,
        description = $3,
        skill_outcomes = $4,
        duration = $5,
        instructor_name = $6,
        schedule = $7,
        delivery_mode = $8,
        location = $9,
        fee_information = $10,
        eligibility = $11,
        capacity = $12,
        start_date = $13,
        certificate_info = $14,
        status = $15,
        is_active = case when $15 = 'published' then true else false end,
        moderation_note = $16,
        updated_at = now()
       where id = $17 and institution_id = $18
       returning *`,
      [
        input.title,
        input.category,
        input.description,
        input.skill_outcomes,
        input.duration,
        input.instructor_name,
        input.schedule,
        input.delivery_mode,
        input.location || null,
        input.fee_information,
        input.eligibility || null,
        input.capacity,
        input.start_date || null,
        input.certificate_info,
        nextStatus,
        moderationNote,
        courseId,
        user.id,
      ],
    );

    return rows[0];
  });
  response.json(updated);
}));

// 8. Add Lesson to Course
institutionRouter.post('/courses/:courseId/lessons', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const courseId = routeUuid(request.params.courseId);
  const input = parsedBody(courseLessonBody, request.body);

  const lesson = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const check = await client.query(`select id from courses where id = $1 and institution_id = $2`, [courseId, user.id]);
    if (!check.rowCount) throw new ApiError(404, 'Course not found.');

    const { rows } = await client.query(
      `insert into course_lessons (
        course_id, lesson_order, title, lesson_type, content_url, duration_minutes, description
      ) values ($1, $2, $3, $4, $5, $6, $7)
      returning *`,
      [
        courseId,
        input.lesson_order,
        input.title,
        input.lesson_type,
        input.content_url || null,
        input.duration_minutes || null,
        input.description || null,
      ],
    );
    return rows[0];
  });
  response.status(201).json(lesson);
}));

// 9. View Enrolled Learners for Course
institutionRouter.get('/courses/:courseId/enrollments', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const courseId = routeUuid(request.params.courseId);

  const enrollments = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    const check = await client.query(`select id from courses where id = $1 and institution_id = $2`, [courseId, user.id]);
    if (!check.rowCount) throw new ApiError(404, 'Course not found.');

    const { rows } = await client.query(
      `select
        ce.id as enrollment_id,
        ce.learner_id,
        ce.status,
        ce.progress_percent,
        ce.attendance_records,
        ce.assignment_submissions,
        ce.quiz_scores,
        ce.instructor_feedback,
        ce.certificate_issued_at,
        ce.certificate_code,
        ce.enrolled_at,
        ce.updated_at,
        coalesce(jsp.profile_data->'personal'->>'full_name', 'Learner') as learner_name,
        coalesce(jsp.profile_data->'contact'->>'email', '') as learner_email,
        coalesce(jsp.profile_data->'contact'->>'primary_phone', '') as learner_phone
       from course_enrollments ce
       left join job_seeker_profiles jsp on jsp.user_id = ce.learner_id
       where ce.course_id = $1
       order by ce.enrolled_at desc`,
      [courseId],
    );

    return rows;
  });
  response.json(enrollments);
}));

// 10. Award Certificate or Feedback to Learner
institutionRouter.post('/enrollments/:enrollmentId/review', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const enrollmentId = routeUuid(request.params.enrollmentId);
  const feedback = typeof request.body.feedback === 'string' ? request.body.feedback.trim() : null;
  const awardCertificate = Boolean(request.body.award_certificate);

  const updated = await inUserTransaction(user.id, async (client) => {
    await assertApprovedInstitution(client, user.id);

    // Verify course belongs to institution
    const check = await client.query(
      `select ce.id, ce.learner_id, ce.course_id, c.title
       from course_enrollments ce
       join courses c on c.id = ce.course_id
       where ce.id = $1 and c.institution_id = $2`,
      [enrollmentId, user.id],
    );
    if (!check.rowCount) throw new ApiError(404, 'Enrollment not found for your institution.');

    const certCode = awardCertificate
      ? `CERT-${check.rows[0].course_id.substring(0, 4).toUpperCase()}-${enrollmentId.substring(0, 6).toUpperCase()}`
      : null;

    const { rows } = await client.query(
      `update course_enrollments set
        instructor_feedback = coalesce($1, instructor_feedback),
        status = case when $2 then 'completed' else status end,
        certificate_issued_at = case when $2 then now() else certificate_issued_at end,
        certificate_code = case when $2 then coalesce(certificate_code, $3) else certificate_code end,
        updated_at = now()
       where id = $4
       returning *`,
      [feedback, awardCertificate, certCode, enrollmentId],
    );

    return rows[0];
  });
  response.json(updated);
}));
