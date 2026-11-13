import { Router } from 'express';
import type { PoolClient } from 'pg';
import { asyncHandler, routeUuid } from '../http.js';
import { authenticatedUser } from '../auth.js';
import { inUserTransaction } from '../db.js';
import { ApiError } from '../errors.js';
import { agentApplicationSubmitBody, parsedBody } from '../validation.js';
import {
  filterAgentDossierDocuments,
  sanitizeAgentDossierProfileData,
} from '../agent-dossier.js';

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Ensure the authenticated user has an active, Admin-approved Agent role
async function assertApprovedAgent(client: PoolClient, userId: string): Promise<void> {
  const { rowCount } = await client.query(
    `select user_id from additional_role_grants where user_id = $1 and role_type = 'agent'`,
    [userId],
  );
  if (!rowCount) {
    throw new ApiError(403, 'Agent authorization is required. You must have an Admin-approved Agent role to access this portal.');
  }
}

// Ensure an agent has a referral code generated, or return existing
async function getOrCreateReferralCode(client: PoolClient, agentId: string): Promise<string> {
  const existing = await client.query<{ code: string }>(
    `select code from agent_referral_codes where agent_id = $1 and is_active limit 1`,
    [agentId],
  );
  if (existing.rows[0]?.code) {
    return existing.rows[0].code;
  }

  // Generate deterministic/unique referral code e.g. AG-XXXXXX
  const codeSuffix = agentId.replace(/-/g, '').substring(0, 6).toUpperCase();
  const code = `AG-${codeSuffix}`;
  await client.query(
    `insert into agent_referral_codes (agent_id, code) values ($1, $2)
     on conflict (code) do nothing`,
    [agentId, code],
  );
  return code;
}

export const agentRouter = Router();

// 1. Verify agent authorization & get agent metadata (tier, referral code)
agentRouter.get('/me', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    await assertApprovedAgent(client, user.id);
    const referralCode = await getOrCreateReferralCode(client, user.id);

    const tierRes = await client.query<{
      tier_name: string;
      assigned_at: string;
      notes: string | null;
    }>(
      `select tier_name, assigned_at, notes from agent_tiers where agent_id = $1`,
      [user.id],
    );

    const agentGrant = await client.query<{ approved_at: string }>(
      `select approved_at from additional_role_grants where user_id = $1 and role_type = 'agent'`,
      [user.id],
    );

    return {
      isApprovedAgent: true,
      agentId: user.id,
      email: user.email ?? '',
      referralCode,
      tier: tierRes.rows[0]?.tier_name ?? null, // "Not configured" if null
      tierDetails: tierRes.rows[0] ?? null,
      approvedAt: agentGrant.rows[0]?.approved_at ?? null,
    };
  });
  response.json(result);
}));

// 2. Overview metrics (real counts for linked candidates, submitted applications, pending activity)
agentRouter.get('/overview', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const overview = await inUserTransaction(user.id, async (client) => {
    await assertApprovedAgent(client, user.id);

    const metricsRes = await client.query<{
      total_linked_candidates: number;
      verified_candidates: number;
      total_applications_submitted: number;
      pending_applications: number;
      accepted_applications: number;
    }>(
      `select
        (select count(*)::int from agent_candidate_links where agent_id = $1) as total_linked_candidates,
        (
          select count(*)::int
          from agent_candidate_links acl
          join job_seeker_profiles jsp on jsp.user_id = acl.candidate_id
          where acl.agent_id = $1 and jsp.review_status = 'approved'
        ) as verified_candidates,
        (
          select count(*)::int
          from job_applications
          where submitted_by_agent_id = $1
        ) as total_applications_submitted,
        (
          select count(*)::int
          from job_applications
          where submitted_by_agent_id = $1 and status in ('submitted', 'under_review')
        ) as pending_applications,
        (
          select count(*)::int
          from job_applications
          where submitted_by_agent_id = $1 and status = 'accepted'
        ) as accepted_applications
      `,
      [user.id],
    );

    const recentApplicationsRes = await client.query(
      `select
        ja.id,
        ja.job_id,
        ja.candidate_id,
        ja.status,
        ja.created_at,
        j.title as job_title,
        j.company as job_company,
        j.location as job_location,
        coalesce(p.profile_data->'personal'->>'full_name', 'Unnamed Candidate') as candidate_name
       from job_applications ja
       join jobs j on j.id = ja.job_id
       left join job_seeker_profiles p on p.user_id = ja.candidate_id
       where ja.submitted_by_agent_id = $1
       order by ja.created_at desc
       limit 5`,
      [user.id],
    );

    return {
      metrics: metricsRes.rows[0],
      recentApplications: recentApplicationsRes.rows,
    };
  });
  response.json(overview);
}));

// 3. Linked candidates list with search, verification and status filters
agentRouter.get('/candidates', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;

  const candidates = await inUserTransaction(user.id, async (client) => {
    await assertApprovedAgent(client, user.id);

    const conditions: string[] = ['acl.agent_id = $1'];
    const values: unknown[] = [user.id];

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`jsp.review_status = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(
        coalesce(jsp.profile_data->'personal'->>'full_name', '') ilike $${idx}
        or coalesce(jsp.profile_data->'contact'->>'email', '') ilike $${idx}
        or coalesce(jsp.profile_data->'professional'->>'primary_occupation', '') ilike $${idx}
        or acl.candidate_id::text ilike $${idx}
      )`);
    }

    const whereClause = `where ${conditions.join(' and ')}`;

    const query = `
      select
        acl.id as link_id,
        acl.candidate_id,
        acl.linked_at,
        jsp.review_status as profile_status,
        jsp.verified_at,
        jsp.updated_at as profile_updated_at,
        coalesce(jsp.profile_data->'personal'->>'full_name', 'Candidate') as full_name,
        coalesce(jsp.profile_data->'contact'->>'email', '') as email,
        coalesce(jsp.profile_data->'contact'->>'primary_phone', '') as phone,
        coalesce(jsp.profile_data->'contact'->>'current_country', '') as country,
        coalesce(jsp.profile_data->'contact'->>'current_city', '') as city,
        coalesce(jsp.profile_data->'professional'->>'primary_occupation', 'Job Seeker') as primary_occupation,
        coalesce(jsp.profile_data->'professional'->>'experience_duration_years', '0') as experience_years,
        (
          select count(*)::int
          from job_applications ja
          where ja.candidate_id = acl.candidate_id and ja.submitted_by_agent_id = $1
        ) as applications_count
      from agent_candidate_links acl
      left join job_seeker_profiles jsp on jsp.user_id = acl.candidate_id
      ${whereClause}
      order by acl.linked_at desc
    `;

    const { rows } = await client.query(query, values);
    return rows;
  });
  response.json(candidates);
}));

// 4. Read-only candidate details (sensitive documents & identity numbers strictly excluded)
agentRouter.get('/candidates/:candidateId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const candidateId = routeUuid(request.params.candidateId);

  const candidateDossier = await inUserTransaction(user.id, async (client) => {
    await assertApprovedAgent(client, user.id);

    // Verify candidate is linked to this agent
    const linkCheck = await client.query(
      `select id, linked_at from agent_candidate_links where agent_id = $1 and candidate_id = $2`,
      [user.id, candidateId],
    );
    if (!linkCheck.rowCount) {
      throw new ApiError(404, 'Candidate is not linked to your agent account.');
    }

    // Get candidate profile
    const profileRes = await client.query(
      `select user_id, profile_data, review_status, verified_at, updated_at
       from job_seeker_profiles where user_id = $1`,
      [candidateId],
    );
    const profile = profileRes.rows[0];
    if (!profile) throw new ApiError(404, 'Candidate profile not found.');

    // Sanitize profile data: remove private national_id and passport numbers
    const rawData = isRecord(profile.profile_data) ? profile.profile_data : {};
    const sanitizedData = sanitizeAgentDossierProfileData(rawData);

    // Strictly query NON-SENSITIVE documents only (NO CNIC FRONT/BACK, NO PASSPORT)
    const docsRes = await client.query(
      `select id, document_type, file_name, content_type, file_size, review_status, updated_at
       from job_seeker_documents
       where user_id = $1
         and document_type not in ('national_id_front', 'national_id_back', 'passport')
       order by updated_at desc`,
      [candidateId],
    );

    // Get applications submitted for this candidate
    const appsRes = await client.query(
      `select ja.id, ja.job_id, ja.status, ja.agent_notes, ja.created_at, ja.updated_at,
              j.title as job_title, j.company as job_company, j.location as job_location
       from job_applications ja
       join jobs j on j.id = ja.job_id
       where ja.candidate_id = $1 and ja.submitted_by_agent_id = $2
       order by ja.created_at desc`,
      [candidateId, user.id],
    );

    return {
      candidateId,
      linkedAt: linkCheck.rows[0].linked_at,
      profile: {
        review_status: profile.review_status,
        verified_at: profile.verified_at,
        updated_at: profile.updated_at,
        profile_data: sanitizedData,
      },
      documents: filterAgentDossierDocuments(docsRes.rows),
      applications: appsRes.rows,
    };
  });
  response.json(candidateDossier);
}));

// 5. Job catalog for Agent search & candidate application submission
agentRouter.get('/jobs', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;
  const location = typeof request.query.location === 'string' ? request.query.location.trim() : undefined;

  const jobs = await inUserTransaction(user.id, async (client) => {
    await assertApprovedAgent(client, user.id);

    const conditions: string[] = ["is_active = true", "status = 'published'"];
    const values: unknown[] = [];

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(title ilike $${idx} or company ilike $${idx} or description ilike $${idx})`);
    }

    if (location && location !== 'all') {
      values.push(`%${location}%`);
      conditions.push(`location ilike $${values.length}`);
    }

    const where = conditions.length ? `where ${conditions.join(' and ')}` : '';
    const query = `
      select id, title, company, location, work_type, compensation, experience_required, skills, benefits, description, created_at
      from jobs
      ${where}
      order by created_at desc
    `;
    const { rows } = await client.query(query, values);
    return rows;
  });
  response.json(jobs);
}));

// 6. Submit job application on behalf of a linked candidate
agentRouter.post('/applications', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const body = parsedBody(agentApplicationSubmitBody, request.body);

  const application = await inUserTransaction(user.id, async (client) => {
    await assertApprovedAgent(client, user.id);

    // 1. Verify candidate is actively linked to this agent
    const link = await client.query(
      `select id from agent_candidate_links where agent_id = $1 and candidate_id = $2`,
      [user.id, body.candidate_id],
    );
    if (!link.rowCount) {
      throw new ApiError(403, 'You can only submit applications for candidates linked to your account.');
    }

    // 2. Verify job exists and is active
    const job = await client.query(
      `select id, title, company from jobs where id = $1 and is_active = true`,
      [body.job_id],
    );
    if (!job.rowCount) {
      throw new ApiError(404, 'The requested job posting was not found or is no longer active.');
    }

    // 3. Check for duplicate application
    const existing = await client.query(
      `select id, status from job_applications where job_id = $1 and candidate_id = $2`,
      [body.job_id, body.candidate_id],
    );
    if (existing.rowCount) {
      throw new ApiError(409, 'An application has already been submitted for this candidate for this job position.');
    }

    // 4. Insert application record with submitted_by_agent_id
    const { rows } = await client.query(
      `insert into job_applications (job_id, candidate_id, submitted_by_agent_id, status, agent_notes)
       values ($1, $2, $3, 'submitted', $4)
       returning id, job_id, candidate_id, submitted_by_agent_id, status, agent_notes, created_at`,
      [body.job_id, body.candidate_id, user.id, body.agent_notes || null],
    );

    return rows[0];
  });
  response.status(201).json(application);
}));

// 7. Get all applications submitted by this agent
agentRouter.get('/applications', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;

  const applications = await inUserTransaction(user.id, async (client) => {
    await assertApprovedAgent(client, user.id);

    const conditions: string[] = ['ja.submitted_by_agent_id = $1'];
    const values: unknown[] = [user.id];

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`ja.status = $${values.length}`);
    }

    const where = `where ${conditions.join(' and ')}`;
    const query = `
      select
        ja.id,
        ja.job_id,
        ja.candidate_id,
        ja.status,
        ja.agent_notes,
        ja.created_at,
        ja.updated_at,
        j.title as job_title,
        j.company as job_company,
        j.location as job_location,
        j.compensation as job_compensation,
        coalesce(p.profile_data->'personal'->>'full_name', 'Candidate') as candidate_name,
        coalesce(p.profile_data->'contact'->>'email', '') as candidate_email,
        p.review_status as candidate_review_status,
        p.verified_at as candidate_verified_at
      from job_applications ja
      join jobs j on j.id = ja.job_id
      left join job_seeker_profiles p on p.user_id = ja.candidate_id
      ${where}
      order by ja.created_at desc
    `;
    const { rows } = await client.query(query, values);
    return rows;
  });
  response.json(applications);
}));
