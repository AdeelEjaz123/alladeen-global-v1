import { Router } from 'express';
import { asyncHandler, routeUuid } from '../http.js';
import { authenticatedUser } from '../auth.js';
import { inUserTransaction } from '../db.js';
import { ApiError } from '../errors.js';
import {
  adminDocumentReviewBody,
  adminProfileReviewBody,
  adminRoleReviewBody,
  adminAgentTierBody,
  adminAssignAgentBody,
  parsedBody,
  type RoleStatus,
  type RoleType,
} from '../validation.js';
import { readPrivateFile } from '../storage.js';

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasValue(record: JsonRecord, key: string): boolean {
  return typeof record[key] === 'string' && (record[key] as string).trim().length > 0;
}

function ageAtLeast18AndAtMost50(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() + 1 !== month
    || date.getUTCDate() !== day
  ) return false;
  const now = new Date();
  let age = now.getUTCFullYear() - year;
  if (now.getUTCMonth() + 1 < month || (now.getUTCMonth() + 1 === month && now.getUTCDate() < day)) age -= 1;
  return age >= 18 && age <= 50;
}

function requiredProfileIsComplete(data: JsonRecord): boolean {
  const personal = isRecord(data.personal) ? data.personal : {};
  const contact = isRecord(data.contact) ? data.contact : {};
  const professional = isRecord(data.professional) ? data.professional : {};
  const hasPrimarySkill = Array.isArray(data.skills) && data.skills.some(
    (skill) => isRecord(skill) && skill.primary === 'true' && hasValue(skill, 'skill_id'),
  );
  return hasValue(personal, 'full_name')
    && hasValue(personal, 'father_name')
    && ageAtLeast18AndAtMost50(personal.date_of_birth)
    && hasValue(personal, 'gender')
    && hasValue(personal, 'nationality')
    && hasValue(personal, 'marital_status')
    && hasValue(personal, 'national_id')
    && hasValue(contact, 'email')
    && hasValue(contact, 'primary_phone')
    && hasValue(contact, 'current_country')
    && hasValue(contact, 'current_city')
    && hasValue(professional, 'professional_title_id')
    && hasValue(professional, 'primary_occupation')
    && hasValue(professional, 'industry')
    && hasPrimarySkill;
}

async function writeAudit(
  client: import('pg').PoolClient,
  actorId: string,
  targetUserId: string,
  entityType: string,
  entityId: string,
  action: string,
  previousState: JsonRecord | null,
  newState: JsonRecord | null,
): Promise<void> {
  await client.query(
    `insert into admin_audit_log
      (target_user_id, entity_type, entity_id, action, previous_state, new_state, actor_id)
     values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)`,
    [
      targetUserId,
      entityType,
      entityId,
      action,
      previousState ? JSON.stringify(previousState) : null,
      newState ? JSON.stringify(newState) : null,
      actorId,
    ],
  );
}

export const adminRouter = Router();

// 1. Verify admin status of authenticated user
adminRouter.get('/me', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const result = await inUserTransaction(admin.id, async () => {
    return {
      isAdmin: true,
      userId: admin.id,
      email: admin.email ?? '',
    };
  }, true);
  response.json(result);
}));

// 2. High-level dashboard overview & metrics
adminRouter.get('/overview', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const overview = await inUserTransaction(admin.id, async (client) => {
    const countsRes = await client.query<{
      pending_documents: number;
      pending_profiles: number;
      pending_role_requests: number;
      approved_profiles: number;
      approved_role_grants: number;
      total_audits: number;
    }>(`
      select
        (select count(*)::int from job_seeker_documents where review_status in ('pending_review', 'corrections_requested')) as pending_documents,
        (select count(*)::int from job_seeker_profiles where review_status in ('pending_review', 'corrections_requested')) as pending_profiles,
        (select count(*)::int from additional_role_requests where status in ('submitted', 'under_review', 'resubmission_required')) as pending_role_requests,
        (select count(*)::int from job_seeker_profiles where review_status = 'approved') as approved_profiles,
        (select count(*)::int from additional_role_grants) as approved_role_grants,
        (select count(*)::int from admin_audit_log) as total_audits
    `);

    const recentAuditsRes = await client.query(
      `select id, target_user_id, entity_type, entity_id, action, actor_id, created_at, previous_state, new_state
       from admin_audit_log order by created_at desc limit 6`,
    );

    const counts = countsRes.rows[0];
    return {
      pendingDocuments: counts?.pending_documents ?? 0,
      pendingProfiles: counts?.pending_profiles ?? 0,
      pendingRoleRequests: counts?.pending_role_requests ?? 0,
      approvedProfiles: counts?.approved_profiles ?? 0,
      approvedRoleGrants: counts?.approved_role_grants ?? 0,
      totalAudits: counts?.total_audits ?? 0,
      recentAudits: recentAuditsRes.rows,
    };
  }, true);
  response.json(overview);
}));

// 3. Document review queue with search, filter, pagination
adminRouter.get('/documents', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;
  const docType = typeof request.query.type === 'string' ? request.query.type : undefined;
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;
  const userId = typeof request.query.userId === 'string' ? request.query.userId.trim() : undefined;

  const documents = await inUserTransaction(admin.id, async (client) => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (userId) {
      values.push(userId);
      conditions.push(`d.user_id = $${values.length}::uuid`);
    }

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`d.review_status = $${values.length}`);
    } else if (!status && !userId) {
      conditions.push(`d.review_status in ('pending_review', 'corrections_requested')`);
    }

    if (docType && docType !== 'all') {
      values.push(docType);
      conditions.push(`d.document_type = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const paramIndex = values.length;
      conditions.push(`(
        d.file_name ilike $${paramIndex}
        or coalesce(p.profile_data->'personal'->>'full_name', '') ilike $${paramIndex}
        or coalesce(p.profile_data->'contact'->>'email', '') ilike $${paramIndex}
        or d.user_id::text ilike $${paramIndex}
      )`);
    }

    const whereClause = conditions.length ? `where ${conditions.join(' and ')}` : '';
    const query = `
      select d.id, d.user_id, d.document_type, d.file_name, d.content_type, d.file_size,
             d.review_status, d.review_note, d.created_at, d.updated_at, d.reviewed_at,
             coalesce(p.profile_data->'personal'->>'full_name', 'Unnamed candidate') as candidate_name,
             coalesce(p.profile_data->'contact'->>'email', '') as candidate_email,
             p.review_status as profile_review_status,
             p.verified_at as candidate_verified_at
      from job_seeker_documents d
      left join job_seeker_profiles p on p.user_id = d.user_id
      ${whereClause}
      order by d.updated_at desc
    `;
    const { rows } = await client.query(query, values);
    return rows;
  }, true);
  response.json(documents);
}));

// 4. Download / stream private document
adminRouter.get('/documents/:documentId/file', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const documentId = routeUuid(request.params.documentId);
  const document = await inUserTransaction(admin.id, async (client) => {
    const { rows } = await client.query<{
      storage_key: string;
      file_name: string;
      content_type: string;
    }>(
      `select storage_key, file_name, content_type
       from job_seeker_documents where id = $1`,
      [documentId],
    );
    if (!rows[0]) throw new ApiError(404, 'Document not found.');
    return rows[0];
  }, true);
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

// 5. Review document decision
adminRouter.post('/documents/:documentId/review', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const documentId = routeUuid(request.params.documentId);
  const decision = parsedBody(adminDocumentReviewBody, request.body);
  if (decision.status !== 'approved' && !decision.reason?.trim()) {
    throw new ApiError(400, 'A reason is required when requesting changes or rejecting a document.');
  }

  const result = await inUserTransaction(admin.id, async (client) => {
    const { rows } = await client.query<{
      user_id: string;
      document_type: string;
      review_status: string;
    }>(
      `select user_id, document_type, review_status from job_seeker_documents
       where id = $1 for update`,
      [documentId],
    );
    const existing = rows[0];
    if (!existing) throw new ApiError(404, 'Document not found.');

    const { rows: updatedRows } = await client.query(
      `update job_seeker_documents
       set review_status = $1, review_note = $2, reviewer_id = $3, reviewed_at = now()
       where id = $4
       returning id, user_id, document_type, review_status, review_note, reviewer_id, reviewed_at`,
      [decision.status, decision.reason?.trim() || null, admin.id, documentId],
    );
    await client.query(
      `insert into document_review_history
        (document_id, user_id, actor_id, action, previous_status, new_status, reason)
       values ($1, $2, $3, $4, $5, $4, $6)`,
      [
        documentId,
        existing.user_id,
        admin.id,
        decision.status,
        existing.review_status,
        decision.reason?.trim() || null,
      ],
    );

    if (
      decision.status !== 'approved'
      && [
        'profile_photo',
        'cv',
        'national_id_front',
        'national_id_back',
      ].includes(existing.document_type)
    ) {
      const { rows: previousProfileRows } = await client.query<{ review_status: string }>(
        `select review_status from job_seeker_profiles
         where user_id = $1 and review_status in ('pending_review', 'approved') for update`,
        [existing.user_id],
      );
      const previousProfileStatus = previousProfileRows[0]?.review_status;
      const { rowCount: profileRowsUpdated } = await client.query(
        `update job_seeker_profiles
         set review_status = 'corrections_requested',
             review_note = $1, reviewer_id = $2, verified_at = null
         where user_id = $3 and review_status in ('pending_review', 'approved')
         returning user_id`,
        [decision.reason?.trim(), admin.id, existing.user_id],
      );
      if (profileRowsUpdated && previousProfileStatus) {
        await client.query(
          `insert into profile_review_history
            (user_id, actor_id, action, previous_status, new_status, reason)
           values ($1, $2, 'corrections_requested', $3, 'corrections_requested', $4)`,
          [existing.user_id, admin.id, previousProfileStatus, decision.reason?.trim()],
        );
      }
    }
    await writeAudit(
      client,
      admin.id,
      existing.user_id,
      'job_seeker_document',
      documentId,
      'document_verification_review',
      { review_status: existing.review_status },
      { review_status: decision.status, reason: decision.reason?.trim() || null },
    );
    return updatedRows[0];
  }, true);
  response.json(result);
}));

// 6. Profiles queue with search and filter
adminRouter.get('/profiles', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;

  const profiles = await inUserTransaction(admin.id, async (client) => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`p.review_status = $${values.length}`);
    } else if (!status) {
      conditions.push(`p.review_status in ('pending_review', 'corrections_requested')`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(
        coalesce(p.profile_data->'personal'->>'full_name', '') ilike $${idx}
        or coalesce(p.profile_data->'contact'->>'email', '') ilike $${idx}
        or coalesce(p.profile_data->'personal'->>'national_id', '') ilike $${idx}
        or p.user_id::text ilike $${idx}
      )`);
    }

    const whereClause = conditions.length ? `where ${conditions.join(' and ')}` : '';
    const query = `
      select p.user_id, p.profile_data, p.review_status, p.review_note, p.verified_at,
             p.reviewer_id, p.created_at, p.updated_at,
             (
               select count(*)::int
               from job_seeker_documents d
               where d.user_id = p.user_id
                 and d.document_type in ('profile_photo', 'cv', 'national_id_front', 'national_id_back')
                 and d.review_status = 'approved'
             ) as approved_required_docs,
             (
               select count(*)::int
               from job_seeker_documents d
               where d.user_id = p.user_id
                 and d.document_type in ('profile_photo', 'cv', 'national_id_front', 'national_id_back')
             ) as submitted_required_docs,
             (
               select count(*)::int
               from job_seeker_documents d
               where d.user_id = p.user_id
             ) as total_documents
      from job_seeker_profiles p
      ${whereClause}
      order by p.updated_at desc
    `;
    const { rows } = await client.query(query, values);
    return rows;
  }, true);
  response.json(profiles);
}));

// 7. Get full candidate profile details, documents, and review history
adminRouter.get('/profiles/:userId', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const userId = routeUuid(request.params.userId);

  const candidate = await inUserTransaction(admin.id, async (client) => {
    const profileRes = await client.query(
      `select user_id, profile_data, review_status, review_note, verified_at,
              reviewer_id, created_at, updated_at
       from job_seeker_profiles where user_id = $1`,
      [userId],
    );
    if (!profileRes.rows[0]) throw new ApiError(404, 'Candidate profile not found.');

    const docsRes = await client.query(
      `select id, user_id, document_type, file_name, content_type, file_size,
              review_status, review_note, created_at, updated_at, reviewed_at
       from job_seeker_documents where user_id = $1
       order by updated_at desc`,
      [userId],
    );

    const historyRes = await client.query(
      `select id, user_id, actor_id, action, previous_status, new_status, reason, created_at
       from profile_review_history where user_id = $1
       order by created_at desc`,
      [userId],
    );

    const agentLinkRes = await client.query(
      `select acl.id as link_id, acl.agent_id, acl.linked_at, acl.notes,
              arc.code as referral_code,
              coalesce(ag_jsp.profile_data->'personal'->>'full_name', arr.form_data->>'full_name', 'AllahDeen Agent') as agent_name
       from agent_candidate_links acl
       left join agent_referral_codes arc on arc.agent_id = acl.agent_id and arc.is_active = true
       left join job_seeker_profiles ag_jsp on ag_jsp.user_id = acl.agent_id
       left join additional_role_requests arr on arr.applicant_id = acl.agent_id and arr.role_type = 'agent'
       where acl.candidate_id = $1`,
      [userId],
    );

    return {
      profile: profileRes.rows[0],
      documents: docsRes.rows,
      history: historyRes.rows,
      agentLink: agentLinkRes.rows[0] ?? null,
    };
  }, true);
  response.json(candidate);
}));

// 8. Review profile decision (award Verified badge if all required documents approved)
adminRouter.post('/profiles/:userId/review', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const userId = routeUuid(request.params.userId);
  const decision = parsedBody(adminProfileReviewBody, request.body);
  if (decision.status === 'corrections_requested' && !decision.reason?.trim()) {
    throw new ApiError(400, 'A reason is required when requesting profile changes.');
  }

  const result = await inUserTransaction(admin.id, async (client) => {
    const { rows } = await client.query<{
      profile_data: JsonRecord;
      review_status: string;
    }>(
      `select profile_data, review_status from job_seeker_profiles
       where user_id = $1 for update`,
      [userId],
    );
    const existing = rows[0];
    if (!existing) {
      throw new ApiError(404, 'Profile awaiting review not found.');
    }

    if (decision.status === 'approved') {
      if (!requiredProfileIsComplete(existing.profile_data)) {
        throw new ApiError(400, 'The profile is incomplete and cannot be approved.');
      }
      const professional = isRecord(existing.profile_data.professional) ? existing.profile_data.professional : {};
      const title = await client.query(
        'select id from professional_titles where id = $1 and is_active',
        [professional.professional_title_id],
      );
      if (!title.rowCount) throw new ApiError(400, 'An active professional title is required for approval.');

      const requiredDocuments = [
        'profile_photo',
        'cv',
        'national_id_front',
        'national_id_back',
      ];
      for (const documentType of requiredDocuments) {
        const document = await client.query<{ review_status: string }>(
          `select review_status from job_seeker_documents
           where user_id = $1 and document_type = $2
           order by updated_at desc limit 1`,
          [userId, documentType],
        );
        if (document.rows[0]?.review_status !== 'approved') {
          throw new ApiError(400, `All latest required profile documents (${documentType.replace(/_/g, ' ')}) must be approved first.`);
        }
      }
    }

    const { rows: updatedRows } = await client.query(
      `update job_seeker_profiles
       set review_status = $1,
           review_note = $2,
           reviewer_id = $3,
           verified_at = case when $1 = 'approved' then now() else null end
       where user_id = $4
       returning user_id, review_status, review_note, verified_at, reviewer_id, updated_at`,
      [
        decision.status,
        decision.status === 'approved' ? null : decision.reason?.trim(),
        admin.id,
        userId,
      ],
    );
    await client.query(
      `insert into profile_review_history
        (user_id, actor_id, action, previous_status, new_status, reason)
       values ($1, $2, $3, $4, $3, $5)`,
      [userId, admin.id, decision.status, existing.review_status, decision.reason?.trim() || null],
    );
    await writeAudit(
      client,
      admin.id,
      userId,
      'job_seeker_profile',
      userId,
      'profile_verification_review',
      { review_status: existing.review_status },
      { review_status: decision.status, reason: decision.reason?.trim() || null },
    );
    return updatedRows[0];
  }, true);
  response.json(result);
}));

// 9. Role applications queue with filtering and history
adminRouter.get('/role-requests', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const status = typeof request.query.status === 'string' ? request.query.status : undefined;
  const roleType = typeof request.query.role_type === 'string' ? request.query.role_type : undefined;
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;

  const result = await inUserTransaction(admin.id, async (client) => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (status && status !== 'all') {
      values.push(status);
      conditions.push(`r.status = $${values.length}`);
    } else if (!status) {
      conditions.push(`r.status in ('submitted', 'under_review', 'resubmission_required')`);
    }

    if (roleType && roleType !== 'all') {
      values.push(roleType);
      conditions.push(`r.role_type = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(
        r.applicant_id::text ilike $${idx}
        or r.form_data::text ilike $${idx}
      )`);
    }

    const whereClause = conditions.length ? `where ${conditions.join(' and ')}` : '';
    const query = `
      select r.id, r.applicant_id, r.role_type, r.form_data, r.status, r.submitted_at,
             r.reviewer_id, r.reviewed_at, r.review_reason, r.created_at, r.updated_at
      from additional_role_requests r
      ${whereClause}
      order by r.submitted_at desc nulls last, r.created_at desc
    `;
    const { rows } = await client.query(query, values);

    if (!rows.length) return { requests: [], history: [] };
    const history = await client.query(
      `select id, request_id, applicant_id, actor_id, action, previous_status,
              new_status, reason, created_at
       from additional_role_request_history
       where request_id = any($1::uuid[]) order by created_at desc`,
      [rows.map((row) => row.id)],
    );
    return { requests: rows, history: history.rows };
  }, true);
  response.json(result);
}));

// 10. Role application decision (approve/reject/resubmission)
adminRouter.post('/role-requests/:requestId/review', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const requestId = routeUuid(request.params.requestId);
  const decision = parsedBody(adminRoleReviewBody, request.body);
  if (['rejected', 'resubmission_required'].includes(decision.status) && !decision.reason?.trim()) {
    throw new ApiError(400, 'A reason is required for this decision.');
  }

  const result = await inUserTransaction(admin.id, async (client) => {
    const { rows } = await client.query<{
      id: string;
      applicant_id: string;
      role_type: RoleType;
      status: RoleStatus;
    }>(
      `select id, applicant_id, role_type, status
       from additional_role_requests where id = $1 for update`,
      [requestId],
    );
    const existing = rows[0];
    if (!existing) {
      throw new ApiError(404, 'Role application not found.');
    }

    if (decision.status === 'approved') {
      await client.query(
        `insert into additional_role_grants (user_id, role_type, request_id, approved_by)
         values ($1, $2, $3, $4)
         on conflict (user_id, role_type) do nothing`,
        [existing.applicant_id, existing.role_type, existing.id, admin.id],
      );
    }
    const finalDecision = ['approved', 'rejected', 'resubmission_required'].includes(decision.status);
    const { rows: updatedRows } = await client.query(
      `update additional_role_requests
       set status = $1, reviewer_id = $2, reviewed_at = $3, review_reason = $4
       where id = $5
       returning id, applicant_id, role_type, status, submitted_at, reviewer_id, reviewed_at, review_reason, updated_at`,
      [
        decision.status,
        admin.id,
        finalDecision ? new Date() : null,
        decision.reason?.trim() || null,
        requestId,
      ],
    );
    await client.query(
      `insert into additional_role_request_history
        (request_id, applicant_id, actor_id, action, previous_status, new_status, reason)
       values ($1, $2, $3, $4, $5, $4, $6)`,
      [requestId, existing.applicant_id, admin.id, decision.status, existing.status, decision.reason?.trim() || null],
    );
    await writeAudit(
      client,
      admin.id,
      existing.applicant_id,
      'additional_role_request',
      requestId,
      decision.status,
      { status: existing.status },
      { status: decision.status, role_type: existing.role_type, reason: decision.reason?.trim() || null },
    );
    if (decision.status === 'approved') {
      await writeAudit(
        client,
        admin.id,
        existing.applicant_id,
        'additional_role_grant',
        `${existing.applicant_id}:${existing.role_type}`,
        'permission_granted',
        null,
        { role_type: existing.role_type, request_id: requestId },
      );
    }
    return updatedRows[0];
  }, true);
  response.json(result);
}));

// 11. Audit logs history
adminRouter.get('/audit-logs', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const entityType = typeof request.query.entity_type === 'string' ? request.query.entity_type : undefined;
  const action = typeof request.query.action === 'string' ? request.query.action : undefined;
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : undefined;

  const result = await inUserTransaction(admin.id, async (client) => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (entityType && entityType !== 'all') {
      values.push(entityType);
      conditions.push(`entity_type = $${values.length}`);
    }

    if (action && action !== 'all') {
      values.push(action);
      conditions.push(`action = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(`(
        target_user_id::text ilike $${idx}
        or entity_id ilike $${idx}
        or actor_id::text ilike $${idx}
      )`);
    }

    const whereClause = conditions.length ? `where ${conditions.join(' and ')}` : '';
    const query = `
      select id, target_user_id, entity_type, entity_id, action, previous_state,
             new_state, actor_id, created_at
      from admin_audit_log
      ${whereClause}
      order by created_at desc
      limit 100
    `;
    const { rows } = await client.query(query, values);
    return rows;
  }, true);
  response.json(result);
}));

// 12. List approved Agents with tier, candidate count, and application stats
adminRouter.get('/agents', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const result = await inUserTransaction(admin.id, async (client) => {
    const { rows } = await client.query(`
      select
        arg.user_id as agent_id,
        arg.approved_at,
        arc.code as referral_code,
        at.tier_name,
        at.assigned_at as tier_assigned_at,
        at.notes as tier_notes,
        coalesce(jsp.profile_data->'personal'->>'full_name', arr.form_data->>'full_name', 'Agent') as agent_name,
        coalesce(jsp.profile_data->'contact'->>'email', arr.form_data->>'email', '') as agent_email,
        (select count(*)::int from agent_candidate_links acl where acl.agent_id = arg.user_id) as linked_candidates_count,
        (select count(*)::int from job_applications ja where ja.submitted_by_agent_id = arg.user_id) as applications_count
      from additional_role_grants arg
      left join additional_role_requests arr on arr.id = arg.request_id
      left join job_seeker_profiles jsp on jsp.user_id = arg.user_id
      left join agent_referral_codes arc on arc.agent_id = arg.user_id and arc.is_active = true
      left join agent_tiers at on at.agent_id = arg.user_id
      where arg.role_type = 'agent'
      order by arg.approved_at desc
    `);
    return rows;
  }, true);
  response.json(result);
}));

// 13. Assign or update Agent Tier
adminRouter.put('/agents/:agentId/tier', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const agentId = routeUuid(request.params.agentId);
  const body = parsedBody(adminAgentTierBody, request.body);

  const result = await inUserTransaction(admin.id, async (client) => {
    const grant = await client.query(
      `select user_id from additional_role_grants where user_id = $1 and role_type = 'agent'`,
      [agentId],
    );
    if (!grant.rowCount) {
      throw new ApiError(404, 'Approved agent not found.');
    }

    const prevTier = await client.query(
      `select tier_name, notes from agent_tiers where agent_id = $1`,
      [agentId],
    );

    const { rows } = await client.query(
      `insert into agent_tiers (agent_id, tier_name, assigned_by, assigned_at, notes)
       values ($1, $2, $3, now(), $4)
       on conflict (agent_id) do update
       set tier_name = $2, assigned_by = $3, assigned_at = now(), notes = $4
       returning agent_id, tier_name, assigned_by, assigned_at, notes`,
      [agentId, body.tier_name, admin.id, body.notes || null],
    );

    await writeAudit(
      client,
      admin.id,
      agentId,
      'agent_tier',
      agentId,
      'tier_updated',
      prevTier.rows[0] ?? null,
      rows[0],
    );

    return rows[0];
  }, true);
  response.json(result);
}));

// 14. Assign or reassign a Candidate to an Agent
adminRouter.post('/candidates/:candidateId/assign-agent', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const candidateId = routeUuid(request.params.candidateId);
  const body = parsedBody(adminAssignAgentBody, request.body);

  const result = await inUserTransaction(admin.id, async (client) => {
    const candidate = await client.query(
      `select user_id from job_seeker_profiles where user_id = $1`,
      [candidateId],
    );
    if (!candidate.rowCount) {
      throw new ApiError(404, 'Candidate profile not found.');
    }

    const agent = await client.query(
      `select user_id from additional_role_grants where user_id = $1 and role_type = 'agent'`,
      [body.agent_id],
    );
    if (!agent.rowCount) {
      throw new ApiError(400, 'Selected user is not an approved agent.');
    }

    if (candidateId === body.agent_id) {
      throw new ApiError(400, 'A candidate cannot be assigned to themselves as an agent.');
    }

    const prevLink = await client.query(
      `select id, agent_id, notes from agent_candidate_links where candidate_id = $1`,
      [candidateId],
    );

    const { rows } = await client.query(
      `insert into agent_candidate_links (agent_id, candidate_id, notes, linked_at)
       values ($1, $2, $3, now())
       on conflict (candidate_id) do update
       set agent_id = $1, notes = $3, linked_at = now()
       returning id, agent_id, candidate_id, linked_at, notes`,
      [body.agent_id, candidateId, body.notes || null],
    );

    await writeAudit(
      client,
      admin.id,
      candidateId,
      'agent_candidate_link',
      candidateId,
      prevLink.rowCount ? 'agent_reassigned' : 'agent_assigned',
      prevLink.rows[0] ?? null,
      rows[0],
    );

    return rows[0];
  }, true);
  response.json(result);
}));

// 15. Unlink a Candidate from their Agent
adminRouter.delete('/candidates/:candidateId/agent', asyncHandler(async (request, response) => {
  const admin = authenticatedUser(request);
  const candidateId = routeUuid(request.params.candidateId);

  const result = await inUserTransaction(admin.id, async (client) => {
    const prevLink = await client.query(
      `select id, agent_id, notes from agent_candidate_links where candidate_id = $1`,
      [candidateId],
    );
    if (!prevLink.rowCount) {
      throw new ApiError(404, 'No agent relationship found for this candidate.');
    }

    await client.query(
      `delete from agent_candidate_links where candidate_id = $1`,
      [candidateId],
    );

    await writeAudit(
      client,
      admin.id,
      candidateId,
      'agent_candidate_link',
      candidateId,
      'agent_unlinked',
      prevLink.rows[0],
      null,
    );

    return { success: true, message: 'Candidate unlinked from agent successfully.' };
  }, true);
  response.json(result);
}));
