import { Router } from 'express';
import type { PoolClient } from 'pg';
import { asyncHandler, routeUuid } from '../http.js';
import { authenticatedUser } from '../auth.js';
import { inUserTransaction } from '../db.js';
import { ApiError } from '../errors.js';
import {
  employerApplicationReviewBody,
  employerJobBody,
  employerProfileBody,
  parsedBody,
} from '../validation.js';
import { readPrivateFile } from '../storage.js';

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Verify that the authenticated user has an Admin-approved Employer role
async function assertApprovedEmployer(client: PoolClient, userId: string): Promise<void> {
  const { rowCount } = await client.query(
    `select user_id from additional_role_grants where user_id = $1 and role_type = 'employer'`,
    [userId],
  );
  if (!rowCount) {
    throw new ApiError(403, 'Employer authorization is required. You must have an Admin-approved Employer role to access this portal.');
  }
}

export const employerRouter = Router();

// 1. Get Employer status and organization profile
employerRouter.get('/me', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const grantRes = await client.query<{ approved_at: string }>(
      `select approved_at from additional_role_grants where user_id = $1 and role_type = 'employer'`,
      [user.id],
    );

    // Fetch existing employer profile
    const profileRes = await client.query(
      `select user_id, organization_name, employer_type, representative_name,
              contact_email, contact_phone, country, city, website, industry, description,
              created_at, updated_at
       from employer_profiles where user_id = $1`,
      [user.id],
    );

    let profile = profileRes.rows[0];

    // If profile not yet created, prefill from their approved role request form_data
    if (!profile) {
      const requestRes = await client.query<{ form_data: JsonRecord }>(
        `select form_data from additional_role_requests
         where applicant_id = $1 and role_type = 'employer' and status = 'approved'
         order by reviewed_at desc limit 1`,
        [user.id],
      );
      const fd = requestRes.rows[0]?.form_data ?? {};
      profile = {
        user_id: user.id,
        organization_name: (fd.organization_name as string) || '',
        employer_type: (fd.employer_type as string) || 'Company',
        representative_name: (fd.representative_name as string) || '',
        contact_email: (fd.contact_email as string) || user.email || '',
        contact_phone: (fd.contact_phone as string) || '',
        country: (fd.country as string) || '',
        city: (fd.city as string) || '',
        website: (fd.website as string) || '',
        industry: '',
        description: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }

    return {
      isApprovedEmployer: true,
      employerId: user.id,
      email: user.email ?? '',
      approvedAt: grantRes.rows[0]?.approved_at ?? null,
      profile,
    };
  });
  response.json(result);
}));

// 2. Update Employer Organization profile
employerRouter.put('/profile', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const input = parsedBody(employerProfileBody, request.body);

  const updated = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const { rows } = await client.query(
      `insert into employer_profiles (
        user_id, organization_name, employer_type, representative_name,
        contact_email, contact_phone, country, city, website, industry, description, updated_at
      ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, now())
      on conflict (user_id) do update set
        organization_name = excluded.organization_name,
        employer_type = excluded.employer_type,
        representative_name = excluded.representative_name,
        contact_email = excluded.contact_email,
        contact_phone = excluded.contact_phone,
        country = excluded.country,
        city = excluded.city,
        website = excluded.website,
        industry = excluded.industry,
        description = excluded.description,
        updated_at = now()
      returning *`,
      [
        user.id,
        input.organization_name,
        input.employer_type,
        input.representative_name,
        input.contact_email,
        input.contact_phone,
        input.country,
        input.city,
        input.website || null,
        input.industry || null,
        input.description || null,
      ],
    );

    return rows[0];
  });
  response.json(updated);
}));

// 3. Overview Metrics & Recent Activity
employerRouter.get('/overview', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const overview = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const metricsRes = await client.query<{
      total_jobs: number;
      published_jobs: number;
      pending_jobs: number;
      draft_jobs: number;
      total_applicants: number;
      shortlisted_applicants: number;
      interviewing_applicants: number;
      hired_applicants: number;
    }>(
      `select
        (select count(*)::int from jobs where employer_id = $1) as total_jobs,
        (select count(*)::int from jobs where employer_id = $1 and status = 'published') as published_jobs,
        (select count(*)::int from jobs where employer_id = $1 and status = 'pending_approval') as pending_jobs,
        (select count(*)::int from jobs where employer_id = $1 and status = 'draft') as draft_jobs,
        (
          select count(*)::int
          from job_applications ja
          join jobs j on j.id = ja.job_id
          where j.employer_id = $1
        ) as total_applicants,
        (
          select count(*)::int
          from job_applications ja
          join jobs j on j.id = ja.job_id
          where j.employer_id = $1 and ja.status = 'shortlisted'
        ) as shortlisted_applicants,
        (
          select count(*)::int
          from job_applications ja
          join jobs j on j.id = ja.job_id
          where j.employer_id = $1 and ja.status = 'interview_scheduled'
        ) as interviewing_applicants,
        (
          select count(*)::int
          from job_applications ja
          join jobs j on j.id = ja.job_id
          where j.employer_id = $1 and ja.status in ('hired', 'accepted')
        ) as hired_applicants
      `,
      [user.id],
    );

    const recentApplicantsRes = await client.query(
      `select
        ja.id as application_id,
        ja.job_id,
        ja.candidate_id,
        ja.status,
        ja.created_at,
        j.title as job_title,
        coalesce(jsp.profile_data->'personal'->>'full_name', 'Applicant') as candidate_name,
        coalesce(jsp.profile_data->'professional'->>'primary_occupation', 'Job Seeker') as candidate_occupation,
        coalesce(jsp.profile_data->'contact'->>'current_city', '') as candidate_city,
        coalesce(jsp.profile_data->'contact'->>'current_country', '') as candidate_country,
        jsp.review_status as candidate_verification_status
       from job_applications ja
       join jobs j on j.id = ja.job_id
       left join job_seeker_profiles jsp on jsp.user_id = ja.candidate_id
       where j.employer_id = $1
       order by ja.created_at desc
       limit 6`,
      [user.id],
    );

    return {
      metrics: metricsRes.rows[0],
      recentApplicants: recentApplicantsRes.rows,
    };
  });
  response.json(overview);
}));

// 4. List Employer's Own Jobs
employerRouter.get('/jobs', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;

  const jobs = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const conditions: string[] = ['j.employer_id = $1'];
    const values: unknown[] = [user.id];

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`j.status = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(j.title ilike $${idx} or j.category ilike $${idx} or j.location ilike $${idx})`);
    }

    const where = `where ${conditions.join(' and ')}`;
    const query = `
      select
        j.id, j.title, j.company, j.location, j.work_type, j.compensation,
        j.experience_required, j.skills, j.benefits, j.description,
        j.category, j.industry, j.vacancies, j.candidate_requirements,
        j.employment_type, j.schedule, j.salary, j.screening_questions,
        j.status, j.moderation_note, j.created_at, j.updated_at,
        (
          select count(*)::int from job_applications ja where ja.job_id = j.id
        ) as applicants_count,
        (
          select count(*)::int from job_applications ja where ja.job_id = j.id and ja.status in ('submitted', 'under_review')
        ) as new_applicants_count
      from jobs j
      ${where}
      order by j.updated_at desc
    `;

    const { rows } = await client.query(query, values);
    return rows;
  });
  response.json(jobs);
}));

// 5. Get Job Details
employerRouter.get('/jobs/:jobId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const jobId = routeUuid(request.params.jobId);

  const job = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const { rows } = await client.query(
      `select * from jobs where id = $1 and employer_id = $2`,
      [jobId, user.id],
    );
    if (!rows[0]) throw new ApiError(404, 'Job posting not found.');
    return rows[0];
  });
  response.json(job);
}));

// 6. Create Job (Draft or Pending Approval)
employerRouter.post('/jobs', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const input = parsedBody(employerJobBody, request.body);

  const created = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    // Get company name from employer profile
    const orgRes = await client.query<{ organization_name: string }>(
      `select organization_name from employer_profiles where user_id = $1`,
      [user.id],
    );
    const company = orgRes.rows[0]?.organization_name || 'Employer';

    const { rows } = await client.query(
      `insert into jobs (
        employer_id, title, company, location, work_type, compensation,
        experience_required, skills, benefits, description,
        category, industry, vacancies, candidate_requirements,
        employment_type, schedule, salary, screening_questions,
        status, is_active, moderation_note, updated_at
      ) values (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10,
        $11, $12, $13, $14,
        $15, $16, $17, $18::jsonb,
        $19, case when $19 = 'published' then true else false end, null, now()
      ) returning *`,
      [
        user.id,
        input.title,
        company,
        input.location,
        input.employment_type || 'Full-Time • Onsite',
        input.salary,
        input.candidate_requirements || 'Relevant experience required',
        input.skills,
        input.benefits,
        input.description,
        input.category || null,
        input.industry || null,
        input.vacancies,
        input.candidate_requirements || null,
        input.employment_type || null,
        input.schedule || null,
        input.salary,
        JSON.stringify(input.screening_questions || []),
        input.status, // 'draft' or 'pending_approval'
      ],
    );

    return rows[0];
  });
  response.status(201).json(created);
}));

// 7. Update Job (Respect moderation: significant changes require re-approval)
employerRouter.put('/jobs/:jobId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const jobId = routeUuid(request.params.jobId);
  const input = parsedBody(employerJobBody, request.body);

  const updated = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const existingRes = await client.query(
      `select id, status, title, salary, location, description from jobs where id = $1 and employer_id = $2 for update`,
      [jobId, user.id],
    );
    const existing = existingRes.rows[0];
    if (!existing) throw new ApiError(404, 'Job posting not found.');

    // If an approved job is modified significantly, flag that decision: transition to pending_approval
    let nextStatus: string = input.status;
    let moderationNote: string | null = null;
    if (existing.status === 'published') {
      const significantChange =
        existing.title !== input.title ||
        existing.salary !== input.salary ||
        existing.location !== input.location ||
        existing.description !== input.description;

      if (significantChange) {
        nextStatus = 'pending_approval';
        moderationNote = 'Re-moderation required due to significant updates to title, compensation, location, or terms.';
      } else {
        nextStatus = 'published';
      }
    }

    const { rows } = await client.query(
      `update jobs set
        title = $1,
        location = $2,
        work_type = $3,
        compensation = $4,
        experience_required = $5,
        skills = $6,
        benefits = $7,
        description = $8,
        category = $9,
        industry = $10,
        vacancies = $11,
        candidate_requirements = $12,
        employment_type = $13,
        schedule = $14,
        salary = $15,
        screening_questions = $16::jsonb,
        status = $17,
        is_active = case when $17 = 'published' then true else false end,
        moderation_note = $18,
        updated_at = now()
       where id = $19 and employer_id = $20
       returning *`,
      [
        input.title,
        input.location,
        input.employment_type || 'Full-Time • Onsite',
        input.salary,
        input.candidate_requirements || 'Relevant experience required',
        input.skills,
        input.benefits,
        input.description,
        input.category || null,
        input.industry || null,
        input.vacancies,
        input.candidate_requirements || null,
        input.employment_type || null,
        input.schedule || null,
        input.salary,
        JSON.stringify(input.screening_questions || []),
        nextStatus,
        moderationNote,
        jobId,
        user.id,
      ],
    );

    return rows[0];
  });
  response.json(updated);
}));

// 8. Close or delete Job
employerRouter.delete('/jobs/:jobId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const jobId = routeUuid(request.params.jobId);

  await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const { rowCount } = await client.query(
      `update jobs set status = 'closed', is_active = false, updated_at = now()
       where id = $1 and employer_id = $2`,
      [jobId, user.id],
    );
    if (!rowCount) throw new ApiError(404, 'Job posting not found.');
  });
  response.status(204).end();
}));

// 9. List Applications to Employer's Own Jobs (Filtered & Searched)
employerRouter.get('/applications', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const jobId = typeof request.query.job_id === 'string' ? request.query.job_id : undefined;
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;

  const applications = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const conditions: string[] = ['j.employer_id = $1'];
    const values: unknown[] = [user.id];

    if (jobId && jobId !== 'all') {
      values.push(jobId);
      conditions.push(`ja.job_id = $${values.length}::uuid`);
    }

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`ja.status = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(
        coalesce(jsp.profile_data->'personal'->>'full_name', '') ilike $${idx}
        or coalesce(jsp.profile_data->'professional'->>'primary_occupation', '') ilike $${idx}
        or j.title ilike $${idx}
      )`);
    }

    const where = `where ${conditions.join(' and ')}`;
    const query = `
      select
        ja.id as application_id,
        ja.job_id,
        ja.candidate_id,
        ja.status,
        ja.employer_notes,
        ja.employer_rating,
        ja.agent_notes,
        ja.created_at,
        ja.updated_at,
        ja.reviewed_at,
        j.title as job_title,
        j.location as job_location,
        coalesce(jsp.profile_data->'personal'->>'full_name', 'Applicant') as candidate_name,
        coalesce(jsp.profile_data->'professional'->>'primary_occupation', 'Job Seeker') as candidate_occupation,
        coalesce(jsp.profile_data->'professional'->>'experience_duration_years', '0') as experience_years,
        coalesce(jsp.profile_data->'contact'->>'current_city', '') as candidate_city,
        coalesce(jsp.profile_data->'contact'->>'current_country', '') as candidate_country,
        coalesce(jsp.profile_data->'contact'->>'email', '') as candidate_email,
        coalesce(jsp.profile_data->'contact'->>'primary_phone', '') as candidate_phone,
        jsp.review_status as candidate_verification_status,
        (
          select id from job_seeker_documents d
          where d.user_id = ja.candidate_id and d.document_type = 'cv'
          order by d.updated_at desc limit 1
        ) as cv_document_id
      from job_applications ja
      join jobs j on j.id = ja.job_id
      left join job_seeker_profiles jsp on jsp.user_id = ja.candidate_id
      ${where}
      order by ja.created_at desc
    `;

    const { rows } = await client.query(query, values);
    return rows;
  });
  response.json(applications);
}));

// 10. Get Candidate Application Dossier (Privacy-Preserved)
employerRouter.get('/applications/:applicationId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const applicationId = routeUuid(request.params.applicationId);

  const dossier = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    const appRes = await client.query(
      `select ja.*, j.title as job_title, j.location as job_location
       from job_applications ja
       join jobs j on j.id = ja.job_id
       where ja.id = $1 and j.employer_id = $2`,
      [applicationId, user.id],
    );
    const application = appRes.rows[0];
    if (!application) throw new ApiError(404, 'Application not found for your organization.');

    // Fetch candidate profile
    const profileRes = await client.query(
      `select user_id, profile_data, review_status, verified_at, updated_at
       from job_seeker_profiles where user_id = $1`,
      [application.candidate_id],
    );
    const profile = profileRes.rows[0];
    if (!profile) throw new ApiError(404, 'Candidate profile not found.');

    // Sanitize profile data:
    // EXCLUDE national_id, national_id_issue_date, passport numbers, and exact street address!
    const rawData = isRecord(profile.profile_data) ? profile.profile_data : {};
    const sanitizedPersonal = isRecord(rawData.personal)
      ? {
          full_name: rawData.personal.full_name,
          father_name: rawData.personal.father_name,
          gender: rawData.personal.gender,
          nationality: rawData.personal.nationality,
          marital_status: rawData.personal.marital_status,
          date_of_birth: rawData.personal.date_of_birth,
          // Exclude national_id
        }
      : {};

    const sanitizedContact = isRecord(rawData.contact)
      ? {
          email: rawData.contact.email,
          primary_phone: rawData.contact.primary_phone,
          current_country: rawData.contact.current_country,
          current_city: rawData.contact.current_city,
          // Exclude current_address (exact street address strictly hidden)
        }
      : {};

    const sanitizedData = {
      ...rawData,
      personal: sanitizedPersonal,
      contact: sanitizedContact,
      passport: {}, // Exclude passport numbers
    };

    // Vetted CV document only
    const cvRes = await client.query(
      `select id, file_name, content_type, file_size, review_status, updated_at
       from job_seeker_documents
       where user_id = $1 and document_type = 'cv'
       order by updated_at desc limit 1`,
      [application.candidate_id],
    );

    return {
      application,
      profile: {
        review_status: profile.review_status,
        verified_at: profile.verified_at,
        updated_at: profile.updated_at,
        profile_data: sanitizedData,
      },
      cvDocument: cvRes.rows[0] ?? null,
    };
  });
  response.json(dossier);
}));

// 11. Review / Update Candidate Application Stage (shortlist, interview, offer, hire, reject)
employerRouter.post('/applications/:applicationId/review', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const applicationId = routeUuid(request.params.applicationId);
  const decision = parsedBody(employerApplicationReviewBody, request.body);

  const updated = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    // Verify application belongs to one of this employer's jobs
    const checkRes = await client.query(
      `select ja.id, ja.status, j.title
       from job_applications ja
       join jobs j on j.id = ja.job_id
       where ja.id = $1 and j.employer_id = $2 for update`,
      [applicationId, user.id],
    );
    if (!checkRes.rows[0]) throw new ApiError(404, 'Application not found for your organization.');

    const { rows } = await client.query(
      `update job_applications set
        status = $1,
        employer_notes = $2,
        employer_rating = coalesce($3, employer_rating),
        reviewed_at = now(),
        updated_at = now()
       where id = $4
       returning id, job_id, candidate_id, status, employer_notes, employer_rating, reviewed_at, updated_at`,
      [
        decision.status,
        decision.employer_notes?.trim() || null,
        decision.employer_rating ?? null,
        applicationId,
      ],
    );

    return rows[0];
  });
  response.json(updated);
}));

// 12. Stream Candidate CV file for this employer's applicant
employerRouter.get('/applications/:applicationId/cv', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const applicationId = routeUuid(request.params.applicationId);

  const document = await inUserTransaction(user.id, async (client) => {
    await assertApprovedEmployer(client, user.id);

    // Verify candidate applied to employer's job
    const appRes = await client.query(
      `select ja.candidate_id from job_applications ja
       join jobs j on j.id = ja.job_id
       where ja.id = $1 and j.employer_id = $2`,
      [applicationId, user.id],
    );
    if (!appRes.rows[0]) throw new ApiError(404, 'Application not found.');

    const candidateId = appRes.rows[0].candidate_id;

    // Fetch CV document ONLY
    const docRes = await client.query<{
      storage_key: string;
      file_name: string;
      content_type: string;
    }>(
      `select storage_key, file_name, content_type from job_seeker_documents
       where user_id = $1 and document_type = 'cv'
       order by updated_at desc limit 1`,
      [candidateId],
    );
    if (!docRes.rows[0]) throw new ApiError(404, 'Candidate CV document is not available.');

    return docRes.rows[0];
  });

  const content = await readPrivateFile(document.storage_key);
  const safeDownloadName = document.file_name.replace(/["\\\r\n]/g, '_');
  response
    .set('Content-Type', document.content_type)
    .set('Content-Length', String(content.length))
    .set('Content-Disposition', `attachment; filename="${safeDownloadName}"`)
    .set('Cache-Control', 'private, no-store')
    .set('X-Content-Type-Options', 'nosniff')
    .send(content);
}));
