import { Router } from 'express';
import type { PoolClient } from 'pg';
import { asyncHandler, routeParam, routeUuid } from '../http.js';
import { ApiError } from '../errors.js';
import { inUserTransaction } from '../db.js';
import { authenticatedUser } from '../auth.js';
import { profileSectionBody, profileSections, parsedBody, candidateAgentLinkBody } from '../validation.js';
import { allowedDocumentTypes } from '../storage.js';

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sectionForValue(data: unknown, key: string): string {
  if (!isRecord(data) || typeof data[key] !== 'string') return '';
  return (data[key] as string).trim();
}

function parseAge(dateOfBirth: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return null;
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const birthDate = new Date(Date.UTC(year, month - 1, day));
  if (
    birthDate.getUTCFullYear() !== year
    || birthDate.getUTCMonth() + 1 !== month
    || birthDate.getUTCDate() !== day
  ) return null;
  const today = new Date();
  let age = today.getUTCFullYear() - year;
  if (
    today.getUTCMonth() + 1 < month
    || (today.getUTCMonth() + 1 === month && today.getUTCDate() < day)
  ) age -= 1;
  return age;
}

async function validateSectionReferences(
  client: PoolClient,
  section: string,
  value: unknown,
): Promise<void> {
  if (section === 'professional') {
    const titleId = sectionForValue(value, 'professional_title_id');
    if (titleId) {
      const { rowCount } = await client.query(
        'select id from professional_titles where id = $1 and is_active',
        [titleId],
      );
      if (!rowCount) throw new ApiError(400, 'Select an active professional title.');
    }
  }

  if (section === 'skills' && Array.isArray(value)) {
    for (const skill of value) {
      if (!isRecord(skill) || typeof skill.skill_id !== 'string' || !skill.skill_id) continue;
      if (typeof skill.category_id !== 'string' || !skill.category_id) {
        throw new ApiError(400, 'Choose a category for each selected skill.');
      }
      const { rowCount } = await client.query(
        `select id from profile_skills
         where id = $1 and category_id = $2 and is_active`,
        [skill.skill_id, skill.category_id],
      );
      if (!rowCount) throw new ApiError(400, 'Choose each skill from its selected category.');
    }
  }
}

async function profileForReview(
  client: PoolClient,
  userId: string,
): Promise<JsonRecord> {
  const { rows } = await client.query<{ profile_data: JsonRecord }>(
    'select profile_data from job_seeker_profiles where user_id = $1',
    [userId],
  );
  if (!rows[0]) throw new ApiError(400, 'Save your profile before submitting it for review.');
  return rows[0].profile_data;
}

function isProfileCompleteForApplications(data: unknown, email?: string): boolean {
  if (!isRecord(data)) return false;
  const personal = isRecord(data.personal) ? data.personal : {};
  const contact = isRecord(data.contact) ? data.contact : {};
  const professional = isRecord(data.professional) ? data.professional : {};
  const hasPrimarySkill = Array.isArray(data.skills) && data.skills.some(
    (skill) => isRecord(skill) && (skill.primary === 'true' || skill.primary === true) && Boolean(sectionForValue(skill, 'skill_id')),
  );
  const age = parseAge(sectionForValue(personal, 'date_of_birth'));

  return Boolean(
    sectionForValue(personal, 'full_name')
    && sectionForValue(personal, 'father_name')
    && age !== null && age >= 18 && age <= 50
    && sectionForValue(personal, 'gender')
    && sectionForValue(personal, 'nationality')
    && sectionForValue(personal, 'marital_status')
    && sectionForValue(personal, 'national_id')
    && (email || sectionForValue(contact, 'email'))
    && sectionForValue(contact, 'primary_phone')
    && sectionForValue(contact, 'current_country')
    && sectionForValue(contact, 'current_city')
    && sectionForValue(professional, 'professional_title_id')
    && sectionForValue(professional, 'primary_occupation')
    && sectionForValue(professional, 'industry')
    && hasPrimarySkill
  );
}

export const profileRouter = Router();

profileRouter.get('/jobs', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const jobs = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query(
      `select
        j.id, j.title, j.company, j.location, j.work_type, j.compensation,
        j.experience_required, j.skills, j.benefits, j.description, j.created_at,
        ja.status as application_status
       from jobs j
       left join job_applications ja on ja.job_id = j.id and ja.candidate_id = $1
       where j.is_active = true and j.status = 'published'
       order by j.created_at desc`,
      [user.id],
    );
    return rows;
  });
  response.json(jobs);
}));

profileRouter.post('/jobs/:jobId/applications', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const jobId = routeUuid(request.params.jobId);
  const application = await inUserTransaction(user.id, async (client) => {
    // 1. Check if candidate has completed profile data
    const { rows: profileRows } = await client.query<{ profile_data: JsonRecord }>(
      'select profile_data from job_seeker_profiles where user_id = $1',
      [user.id],
    );
    const candidateProfile = profileRows[0]?.profile_data;
    if (!candidateProfile || !isProfileCompleteForApplications(candidateProfile, user.email)) {
      throw new ApiError(
        400,
        'Please complete your profile before applying for jobs. Employers require your personal details, qualifications, and skills to evaluate your application.',
      );
    }

    const job = await client.query(
      `select id from jobs where id = $1 and is_active = true and status = 'published'`,
      [jobId],
    );
    if (!job.rowCount) {
      throw new ApiError(404, 'The requested job posting was not found or is no longer active.');
    }

    const { rows } = await client.query(
      `insert into job_applications (job_id, candidate_id, status)
       values ($1, $2, 'submitted')
       on conflict (job_id, candidate_id) do nothing
       returning id, job_id, candidate_id, status, created_at`,
      [jobId, user.id],
    );
    if (!rows[0]) {
      throw new ApiError(409, 'You have already applied for this job.');
    }
    return rows[0];
  });
  response.status(201).json(application);
}));

profileRouter.get('/', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query(
      `select profile_data, review_status, review_note, verified_at, created_at, updated_at
       from job_seeker_profiles where user_id = $1`,
      [user.id],
    );
    return rows[0] ?? {
      profile_data: {},
      review_status: 'draft',
      review_note: null,
      verified_at: null,
      created_at: null,
      updated_at: null,
    };
  });
  response.json(result);
}));

profileRouter.get('/catalogs', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    const titles = await client.query(
      'select id, name from professional_titles where is_active order by name',
    );
    const categories = await client.query(
      'select id, name from skill_categories where is_active order by name',
    );
    const skills = await client.query(
      'select id, category_id, name from profile_skills where is_active order by name',
    );
    return {
      titles: titles.rows,
      categories: categories.rows,
      skills: skills.rows,
      document_types: allowedDocumentTypes,
    };
  });
  response.json(result);
}));

profileRouter.get('/agent-link', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query<{
      link_id: string;
      agent_id: string;
      linked_at: string;
      referral_code: string | null;
      agent_name: string;
    }>(
      `select
        acl.id as link_id,
        acl.agent_id,
        acl.linked_at,
        arc.code as referral_code,
        coalesce(ag_profile.profile_data->'personal'->>'full_name', 'AllahDeen Verified Agent') as agent_name
       from agent_candidate_links acl
       left join agent_referral_codes arc on arc.id = acl.referral_code_id
       left join job_seeker_profiles ag_profile on ag_profile.user_id = acl.agent_id
       where acl.candidate_id = $1`,
      [user.id],
    );
    if (!rows[0]) {
      return { linked: false, link: null };
    }
    return {
      linked: true,
      link: rows[0],
    };
  });
  response.json(result);
}));

profileRouter.post('/agent-link', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const body = parsedBody(candidateAgentLinkBody, request.body);
  const code = body.referral_code.trim().toUpperCase();

  const linkResult = await inUserTransaction(user.id, async (client) => {
    // 1. Check if candidate is already linked to an agent
    const existingLink = await client.query(
      `select id from agent_candidate_links where candidate_id = $1`,
      [user.id],
    );
    if (existingLink.rowCount) {
      throw new ApiError(
        409,
        'You are already linked to an Agent. In accordance with AllahDeen Global policy, candidate-agent links are permanent and cannot be changed or removed without Admin assistance.',
      );
    }

    // 2. Validate referral code and ensure agent is approved
    const codeRes = await client.query<{
      id: string;
      agent_id: string;
      code: string;
    }>(
      `select arc.id, arc.agent_id, arc.code
       from agent_referral_codes arc
       join additional_role_grants arg on arg.user_id = arc.agent_id and arg.role_type = 'agent'
       where upper(arc.code) = $1 and arc.is_active = true limit 1`,
      [code],
    );
    const codeRecord = codeRes.rows[0];
    if (!codeRecord) {
      throw new ApiError(404, 'Invalid or inactive agent referral code. Check the code and try again.');
    }

    // 3. Prevent self-linking if the user is an agent
    if (codeRecord.agent_id === user.id) {
      throw new ApiError(400, 'You cannot link to yourself as an agent.');
    }

    // 4. Create the link
    const { rows } = await client.query(
      `insert into agent_candidate_links (agent_id, candidate_id, referral_code_id, linked_at)
       values ($1, $2, $3, now())
       returning id, agent_id, candidate_id, linked_at`,
      [codeRecord.agent_id, user.id, codeRecord.id],
    );

    return {
      success: true,
      linkId: rows[0].id,
      agentId: rows[0].agent_id,
      referralCode: codeRecord.code,
      linkedAt: rows[0].linked_at,
    };
  });
  response.status(201).json(linkResult);
}));

profileRouter.put('/sections/:section', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const section = routeParam(request.params.section);
  if (!profileSections.includes(section as typeof profileSections[number])) {
    throw new ApiError(400, 'Unknown profile section.');
  }
  const { section_data: sectionData } = parsedBody(profileSectionBody, request.body);
  const isRepeatedSection = ['skills', 'work_experience', 'education', 'certifications', 'languages'].includes(section);
  if (isRepeatedSection !== Array.isArray(sectionData)) {
    throw new ApiError(400, 'This profile section has an invalid data format.');
  }

  let data = section === 'contact' && isRecord(sectionData)
    ? { ...sectionData, email: user.email ?? '' }
    : sectionData;

  if (section === 'skills' && Array.isArray(data) && data.length > 0) {
    const hasPrimary = data.some((s) => isRecord(s) && s.primary === 'true');
    if (!hasPrimary && isRecord(data[0])) {
      data = data.map((item, idx) => idx === 0 && isRecord(item) ? { ...item, primary: 'true' } : item);
    }
  }

  if (section === 'personal' && isRecord(data)) {
    const dateOfBirth = typeof data.date_of_birth === 'string' ? data.date_of_birth : '';
    if (dateOfBirth) {
      const age = parseAge(dateOfBirth);
      if (age === null || age < 18 || age > 50) {
        throw new ApiError(400, 'Job Seeker age must be between 18 and 50. Check the date of birth and try again.');
      }
    }
  }

  const profile = await inUserTransaction(user.id, async (client) => {
    await validateSectionReferences(client, section, data);
    const { rows } = await client.query(
      `insert into job_seeker_profiles (user_id, profile_data)
       values ($1, jsonb_build_object($2::text, $3::jsonb))
       on conflict (user_id) do update
         set profile_data = job_seeker_profiles.profile_data || jsonb_build_object($2::text, $3::jsonb)
       returning profile_data, review_status, review_note, verified_at, created_at, updated_at`,
      [user.id, section, JSON.stringify(data)],
    );
    return rows[0];
  });
  response.json(profile);
}));

profileRouter.post('/submit', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const result = await inUserTransaction(user.id, async (client) => {
    const profileData = await profileForReview(client, user.id);
    const personal = isRecord(profileData.personal) ? profileData.personal : {};
    const contact = isRecord(profileData.contact) ? profileData.contact : {};
    const professional = isRecord(profileData.professional) ? profileData.professional : {};
    const dateOfBirth = typeof personal.date_of_birth === 'string' ? personal.date_of_birth : '';
    const age = parseAge(dateOfBirth);
    let hasPrimarySkill = Array.isArray(profileData.skills) && profileData.skills.some(
      (skill) => isRecord(skill) && skill.primary === 'true' && typeof skill.skill_id === 'string' && skill.skill_id,
    );
    if (!hasPrimarySkill && Array.isArray(profileData.skills)) {
      const firstValid = profileData.skills.find(
        (skill) => isRecord(skill) && typeof skill.skill_id === 'string' && skill.skill_id.trim() !== '',
      );
      if (firstValid && isRecord(firstValid)) {
        firstValid.primary = 'true';
        hasPrimarySkill = true;
        await client.query(
          `update job_seeker_profiles
           set profile_data = jsonb_set(profile_data, '{skills}', $2::jsonb)
           where user_id = $1`,
          [user.id, JSON.stringify(profileData.skills)],
        );
      }
    }

    if (
      !sectionForValue(personal, 'full_name')
      || !sectionForValue(personal, 'father_name')
      || age === null || age < 18 || age > 50
      || !sectionForValue(personal, 'gender')
      || !sectionForValue(personal, 'nationality')
      || !sectionForValue(personal, 'marital_status')
      || !sectionForValue(personal, 'national_id')
      || !user.email
      || !sectionForValue(contact, 'primary_phone')
      || !sectionForValue(contact, 'current_country')
      || !sectionForValue(contact, 'current_city')
      || !sectionForValue(professional, 'professional_title_id')
      || !sectionForValue(professional, 'primary_occupation')
      || !sectionForValue(professional, 'industry')
      || !hasPrimarySkill
    ) {
      throw new ApiError(400, 'Complete the required profile sections before submitting.');
    }

    const { rows: titleRows } = await client.query(
      'select id from professional_titles where id = $1 and is_active',
      [professional.professional_title_id],
    );
    if (!titleRows.length) throw new ApiError(400, 'Select an active professional title before submitting.');

    const requiredTypes = [
      'profile_photo',
      'cv',
      'national_id_front',
      'national_id_back',
    ];
    for (const documentType of requiredTypes) {
      const { rows } = await client.query<{ review_status: string }>(
        `select review_status from job_seeker_documents
         where user_id = $1 and document_type = $2
         order by updated_at desc limit 1`,
        [user.id, documentType],
      );
      if (!rows[0] || rows[0].review_status === 'rejected') {
        throw new ApiError(400, 'Upload all required profile documents before submitting.');
      }
    }

    const { rows: existingRows } = await client.query<{ review_status: string }>(
      'select review_status from job_seeker_profiles where user_id = $1 for update',
      [user.id],
    );
    const previousStatus = existingRows[0]?.review_status ?? 'draft';
    if (previousStatus === 'approved' || previousStatus === 'pending_review') {
      throw new ApiError(409, 'This profile is not available for submission right now.');
    }

    const { rows } = await client.query(
      `update job_seeker_profiles
       set review_status = 'pending_review', review_note = null, reviewer_id = null
       where user_id = $1
       returning profile_data, review_status, review_note, verified_at, created_at, updated_at`,
      [user.id],
    );
    await client.query(
      `insert into profile_review_history
         (user_id, actor_id, action, previous_status, new_status)
       values ($1, $1, 'submitted', $2, 'pending_review')`,
      [user.id, previousStatus],
    );
    return rows[0];
  });
  response.json(result);
}));
