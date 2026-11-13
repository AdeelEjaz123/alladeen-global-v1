import { Router } from 'express';
import { asyncHandler } from '../http.js';
import { authenticatedUser } from '../auth.js';
import { inUserTransaction } from '../db.js';
import { ApiError } from '../errors.js';
import {
  parsedBody,
  roleRequestBody,
  type RoleStatus,
  type RoleType,
} from '../validation.js';
type FormData = Record<string, string>;

const requiredFields: Record<RoleType, string[]> = {
  agent: ['full_name', 'email', 'phone', 'current_country', 'current_city', 'experience', 'areas_of_operation'],
  employer: ['employer_type', 'organization_name', 'representative_name', 'contact_email', 'contact_phone', 'country', 'city'],
  training_institution: [
    'institution_name', 'institution_type', 'registration_details', 'description',
    'country', 'city', 'contact_person', 'contact_email', 'contact_phone',
  ],
};

function assertComplete(role: RoleType, data: FormData): void {
  if (requiredFields[role].some((field) => !data[field]?.trim())) {
    throw new ApiError(400, 'Complete all required application fields before submitting.');
  }
}

export const roleRequestsRouter = Router();

roleRequestsRouter.get('/', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    const requests = await client.query(
      `select id, role_type, form_data, status, submitted_at,
              reviewer_id, reviewed_at, review_reason, created_at, updated_at
       from additional_role_requests
       where applicant_id = $1 order by updated_at desc`,
      [user.id],
    );
    const history = requests.rows.length
      ? await client.query(
        `select id, request_id, action, previous_status, new_status, reason, created_at
         from additional_role_request_history
         where applicant_id = $1 order by created_at desc`,
        [user.id],
      )
      : { rows: [] };
    const grants = await client.query(
      'select role_type from additional_role_grants where user_id = $1',
      [user.id],
    );
    return {
      requests: requests.rows,
      history: history.rows,
      approved_roles: grants.rows.map((grant) => grant.role_type),
    };
  });
  response.json(result);
}));

roleRequestsRouter.post('/', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const input = parsedBody(roleRequestBody, request.body);
  const id = await inUserTransaction(user.id, async (client) => {
    const role = input.role_type;
    const formData = input.form_data;
    if (input.submit) assertComplete(role, formData);

    let existing: {
      id: string;
      role_type: RoleType;
      status: RoleStatus;
    } | undefined;

    if (input.request_id) {
      const { rows } = await client.query<{
        id: string;
        role_type: RoleType;
        status: RoleStatus;
      }>(
        `select id, role_type, status from additional_role_requests
         where id = $1 and applicant_id = $2 for update`,
        [input.request_id, user.id],
      );
      existing = rows[0];
      if (!existing) throw new ApiError(404, 'Application not found.');
      if (existing.role_type !== role) throw new ApiError(400, 'The application role cannot be changed.');
      if (!['draft', 'rejected', 'resubmission_required'].includes(existing.status)) {
        throw new ApiError(409, 'This application cannot be edited in its current status.');
      }
    } else {
      const { rowCount: existingGrant } = await client.query(
        'select user_id from additional_role_grants where user_id = $1 and role_type = $2',
        [user.id, role],
      );
      if (existingGrant) throw new ApiError(409, 'This role has already been approved for your account.');
      const { rowCount: activeRequest } = await client.query(
        `select id from additional_role_requests
         where applicant_id = $1 and role_type = $2
           and status in ('submitted', 'under_review', 'approved')`,
        [user.id, role],
      );
      if (activeRequest) throw new ApiError(409, 'You already have an active application for this role.');
    }

    const nextStatus: RoleStatus = input.submit ? 'submitted' : 'draft';
    const action = input.submit
      ? existing && ['rejected', 'resubmission_required'].includes(existing.status)
        ? 'resubmitted'
        : 'submitted'
      : 'draft_saved';

    let requestId: string;
    if (existing) {
      const { rows } = await client.query<{ id: string }>(
        `update additional_role_requests
         set form_data = $1::jsonb,
             status = $2,
             submitted_at = case when $3 then now() else submitted_at end,
             reviewer_id = null,
             reviewed_at = null,
             review_reason = null
         where id = $4 and applicant_id = $5
         returning id`,
        [JSON.stringify(formData), nextStatus, input.submit, existing.id, user.id],
      );
      requestId = rows[0].id;
    } else {
      const { rows } = await client.query<{ id: string }>(
        `insert into additional_role_requests
          (applicant_id, role_type, form_data, status, submitted_at)
         values ($1, $2, $3::jsonb, $4, case when $5 then now() else null end)
         returning id`,
        [user.id, role, JSON.stringify(formData), nextStatus, input.submit],
      );
      requestId = rows[0].id;
    }

    await client.query(
      `insert into additional_role_request_history
        (request_id, applicant_id, actor_id, action, previous_status, new_status)
       values ($1, $2, $2, $3, $4, $5)`,
      [requestId, user.id, action, existing?.status ?? null, nextStatus],
    );
    return requestId;
  });

  const saved = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query(
      `select id, role_type, form_data, status, submitted_at,
              reviewer_id, reviewed_at, review_reason, created_at, updated_at
       from additional_role_requests where id = $1 and applicant_id = $2`,
      [id, user.id],
    );
    return rows[0];
  });
  response.status(input.submit ? 201 : 200).json(saved);
}));
