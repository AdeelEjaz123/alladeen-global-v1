-- 002_agent_workspace_and_applications.sql
-- Forward migration for Agent workspace, candidate linking, tiers, jobs, and applications

-- 1. Agent Referral Codes
create table if not exists agent_referral_codes (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null,
  code text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint agent_referral_codes_code_format check (code ~ '^[A-Z0-9_-]{4,20}$')
);
create index if not exists agent_referral_codes_agent_idx on agent_referral_codes (agent_id);

-- 2. Agent Candidate Links (One agent per candidate; candidate cannot leave or change link)
create table if not exists agent_candidate_links (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null,
  candidate_id uuid not null unique,
  referral_code_id uuid references agent_referral_codes(id) on delete set null,
  linked_at timestamptz not null default now(),
  notes text
);
create index if not exists agent_candidate_links_agent_idx on agent_candidate_links (agent_id);
create index if not exists agent_candidate_links_candidate_idx on agent_candidate_links (candidate_id);

-- 3. Agent Tiers (Admin-assigned tier)
create table if not exists agent_tiers (
  agent_id uuid primary key,
  tier_name text not null,
  assigned_by uuid not null,
  assigned_at timestamptz not null default now(),
  notes text
);

-- 4. Jobs Catalog
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  location text not null,
  work_type text not null,
  compensation text not null,
  experience_required text not null,
  skills text[] not null default '{}',
  benefits text[] not null default '{}',
  description text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Job Applications (Submitted by candidates or by agents on behalf of linked candidates)
create table if not exists job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  candidate_id uuid not null,
  submitted_by_agent_id uuid,
  status text not null default 'submitted'
    check (status in ('submitted', 'under_review', 'interview_scheduled', 'accepted', 'rejected', 'withdrawn')),
  agent_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint one_application_per_candidate_per_job unique (job_id, candidate_id)
);
create index if not exists job_applications_candidate_idx on job_applications (candidate_id);
create index if not exists job_applications_agent_idx on job_applications (submitted_by_agent_id);
create index if not exists job_applications_job_idx on job_applications (job_id);

-- Seed marketplace jobs if table is empty
insert into jobs (title, company, location, work_type, compensation, experience_required, skills, benefits, description)
values
  (
    'Senior Industrial Electrician',
    'PowerGrid Middle East',
    'Dubai, UAE',
    'Full-Time • Onsite',
    'AED 6,500 – 8,000 / month',
    '5+ Years',
    array['Industrial Wiring', 'HVAC Panels', 'PLC Diagnostics'],
    array['Visa Sponsored', 'Accommodation Provided', 'Direct Contract'],
    'Seeking a licensed senior industrial electrician for commercial substation maintenance and heavy distribution panel assembly in Dubai.'
  ),
  (
    'Certified Commercial Welder (6G / TIG)',
    'Gulf Energy Contractors',
    'Dammam, KSA',
    'Contract • Visa Sponsored',
    'SAR 5,200 / month',
    '3+ Years',
    array['TIG Welding', 'Pipe Fitting', 'Blueprint Reading'],
    array['Visa Sponsored', 'Flight Ticket Included', 'Health Cover'],
    'Certified welders required for pipeline maintenance project. Includes furnished accommodation, insurance, and round-trip flight allowances.'
  ),
  (
    'Civil Construction Site Supervisor',
    'Al-Hussain Engineering & Infra',
    'Lahore, Pakistan',
    'Full-Time',
    'PKR 140,000 / month',
    '4+ Years',
    array['Site Safety', 'Vendor Coordination', 'AutoCAD'],
    array['Provident Fund', 'EOBI Registered', 'Medical Allowance'],
    'Supervise civil construction milestones for multi-story residential towers, enforce site safety regulations, and track labor productivity.'
  ),
  (
    'Full-Stack Web Developer',
    'TechNexus Global',
    'Karachi / Remote',
    'Remote • Full-Time',
    'PKR 220,000 – 280,000 / month',
    '3+ Years',
    array['React', 'TypeScript', 'Node.js', 'TailwindCSS'],
    array['Annual Bonus', 'Health Insurance', 'Remote Flexibility'],
    'Build marketplace features and client portals with modern React and TypeScript architecture. Flexible working hours and remote allowance.'
  )
on conflict do nothing;

-- Enable Row Level Security
alter table agent_referral_codes enable row level security;
alter table agent_candidate_links enable row level security;
alter table agent_tiers enable row level security;
alter table jobs enable row level security;
alter table job_applications enable row level security;

-- RLS policies for jobs (public read)
create policy jobs_read_all on jobs for select using (true);
create policy agent_referral_codes_read on agent_referral_codes for select using (true);
