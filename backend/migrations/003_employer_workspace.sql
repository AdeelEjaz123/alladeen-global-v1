-- 003_employer_workspace.sql
-- Forward migration for Employer / Job Provider workspace, job moderation, and hiring pipeline

-- 1. Employer Organization Profiles
create table if not exists employer_profiles (
  user_id uuid primary key,
  organization_name text not null,
  employer_type text not null default 'Company' check (employer_type in ('Company', 'Individual', 'Enterprise', 'Government')),
  representative_name text not null,
  contact_email text not null,
  contact_phone text not null,
  country text not null,
  city text not null,
  website text,
  industry text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists employer_profiles_org_idx on employer_profiles (organization_name);

-- 2. Enhance jobs table with employer ownership, categorization, and publication/moderation status
alter table jobs
  add column if not exists employer_id uuid,
  add column if not exists category text,
  add column if not exists industry text,
  add column if not exists vacancies integer not null default 1,
  add column if not exists candidate_requirements text,
  add column if not exists employment_type text,
  add column if not exists schedule text,
  add column if not exists salary text,
  add column if not exists screening_questions jsonb not null default '[]'::jsonb,
  add column if not exists status text not null default 'published',
  add column if not exists moderation_note text,
  add column if not exists updated_at timestamptz not null default now();

-- Ensure status check constraint exists on jobs
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'jobs_status_check'
  ) then
    alter table jobs add constraint jobs_status_check
      check (status in ('draft', 'pending_approval', 'published', 'rejected', 'closed'));
  end if;
end $$;

create index if not exists jobs_employer_idx on jobs (employer_id);
create index if not exists jobs_status_idx on jobs (status);

-- 3. Enhance job_applications status constraint to support full hiring workflow:
-- (submitted -> under_review -> shortlisted -> interview_scheduled -> offered -> hired/accepted -> rejected -> withdrawn)
alter table job_applications drop constraint if exists job_applications_status_check;
alter table job_applications add constraint job_applications_status_check
  check (status in ('submitted', 'under_review', 'shortlisted', 'interview_scheduled', 'offered', 'hired', 'accepted', 'rejected', 'withdrawn'));

alter table job_applications
  add column if not exists employer_notes text,
  add column if not exists employer_rating integer check (employer_rating between 1 and 5),
  add column if not exists reviewed_at timestamptz;

-- 4. Enable Row Level Security on employer_profiles
alter table employer_profiles enable row level security;
create policy employer_profiles_self_read on employer_profiles
  for select using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy employer_profiles_self_write on employer_profiles
  for all using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );

