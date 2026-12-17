import { Router } from 'express';
import { asyncHandler } from '../http.js';
import { pool } from '../db.js';

export const publicRouter = Router();

// 1. Public Published Jobs
publicRouter.get('/jobs', asyncHandler(async (_request, response) => {
  const { rows } = await pool.query(
    `select
      id, title, company, location, work_type, compensation,
      experience_required, skills, benefits, description, created_at
     from jobs
     where is_active = true and status = 'published'
     order by created_at desc
     limit 100`,
  );
  response.json(rows);
}));

// 2. Public Verified Talent
publicRouter.get('/talent', asyncHandler(async (_request, response) => {
  const { rows } = await pool.query(
    `select
      p.user_id as id,
      coalesce(p.profile_data->'personal'->>'full_name', 'Verified Candidate') as full_name,
      coalesce(pt.name, p.profile_data->'professional'->>'primary_occupation', 'Skilled Professional') as title,
      coalesce(p.profile_data->'contact'->>'current_city', '') as city,
      coalesce(p.profile_data->'contact'->>'current_country', '') as country,
      coalesce(p.profile_data->'professional'->>'industry', '') as industry,
      coalesce(p.profile_data->'professional'->>'experience_duration_years', '0') as experience_years,
      coalesce(p.profile_data->'professional'->>'summary', '') as summary,
      p.verified_at
     from job_seeker_profiles p
     left join professional_titles pt
       on pt.id::text = p.profile_data->'professional'->>'professional_title_id'
     where p.review_status = 'approved'
     order by p.verified_at desc nulls last
     limit 100`,
  );
  response.json(rows);
}));

// 3. Public Published Training Courses
publicRouter.get('/courses', asyncHandler(async (_request, response) => {
  const { rows } = await pool.query(
    `select
      c.id, c.title, c.category, c.description, c.skill_outcomes,
      c.duration, c.instructor_name, c.delivery_mode, c.location,
      c.fee_information, c.created_at,
      coalesce(ip.institution_name, 'Accredited Institution') as institution_name
     from courses c
     left join institution_profiles ip on ip.user_id = c.institution_id
     where c.is_active = true and c.status = 'published'
     order by c.created_at desc
     limit 100`,
  );
  response.json(rows);
}));
