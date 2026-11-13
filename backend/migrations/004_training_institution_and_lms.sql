-- 004_training_institution_and_lms.sql
-- Forward migration for Training Institution workspace, Course Management, and Learner LMS

-- 1. Training Institution Profiles
create table if not exists institution_profiles (
  user_id uuid primary key,
  institution_name text not null,
  institution_type text not null default 'Vocational Institute',
  registration_number text,
  description text,
  website text,
  country text not null,
  city text not null,
  address text,
  contact_email text not null,
  contact_phone text not null,
  contact_person text not null,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists institution_profiles_name_idx on institution_profiles (institution_name);

-- 2. Courses Catalog & Management
create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid,
  title text not null,
  category text not null,
  description text not null,
  skill_outcomes text[] not null default '{}',
  duration text not null,
  instructor_name text not null,
  schedule text not null,
  delivery_mode text not null default 'Hybrid' check (delivery_mode in ('Online', 'Physical', 'Hybrid')),
  location text,
  fee_information text not null default 'Tuition details provided upon registration',
  eligibility text,
  capacity integer not null default 30,
  start_date date,
  certificate_info text not null default 'Accredited Certificate upon completion',
  status text not null default 'draft' check (status in ('draft', 'pending_approval', 'published', 'rejected', 'closed')),
  moderation_note text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists courses_institution_idx on courses (institution_id);
create index if not exists courses_status_idx on courses (status);
create index if not exists courses_category_idx on courses (category);

-- 3. Course Lessons / Modules (Videos, PDFs, Assignments, Quizzes)
create table if not exists course_lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  lesson_order integer not null default 1,
  title text not null,
  lesson_type text not null default 'video' check (lesson_type in ('video', 'pdf', 'assignment', 'quiz')),
  content_url text,
  storage_key text,
  duration_minutes integer,
  description text,
  created_at timestamptz not null default now()
);

create index if not exists course_lessons_course_order_idx on course_lessons (course_id, lesson_order);

-- 4. Course Enrollments & Learner LMS Records
create table if not exists course_enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  learner_id uuid not null,
  status text not null default 'enrolled' check (status in ('enrolled', 'in_progress', 'completed', 'dropped')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  completed_lesson_ids uuid[] not null default '{}',
  attendance_records jsonb not null default '[]'::jsonb,
  assignment_submissions jsonb not null default '[]'::jsonb,
  quiz_scores jsonb not null default '[]'::jsonb,
  instructor_feedback text,
  certificate_issued_at timestamptz,
  certificate_code text,
  enrolled_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint one_enrollment_per_learner_per_course unique (course_id, learner_id)
);

create index if not exists course_enrollments_learner_idx on course_enrollments (learner_id);
create index if not exists course_enrollments_course_idx on course_enrollments (course_id);

-- 5. Seed default accredited courses
insert into courses (
  title, category, description, skill_outcomes, duration,
  instructor_name, schedule, delivery_mode, location, fee_information,
  eligibility, capacity, certificate_info, status, is_active
) values
(
  'Industrial Electrical Safety & OSHA Compliance',
  'Electrical & Safety',
  'Standard industrial safety protocols covering lockout-tagout (LOTO), arc flash hazard protection, and substation compliance aligned with GCC standards.',
  array['Lockout-Tagout (LOTO)', 'Arc Flash Protection', 'Substation Safety', 'OSHA Compliance'],
  '4 Weeks (40 Hours)',
  'Engr. Tariq Mehmood',
  'Mon & Wed • 6:00 PM - 9:00 PM',
  'Hybrid',
  'Lahore Technical Center / Online',
  'Fully Sponsored via Industry Grant',
  'Basic electrical trade background or diploma',
  35,
  'Accredited OSHA & GCC Safety Certificate',
  'published',
  true
),
(
  'Commercial HVAC Diagnostics & Chiller Systems',
  'Mechanical & MEP',
  'Comprehensive chiller cycle troubleshooting, variable refrigerant flow (VRF) installation, and preventive maintenance for commercial facilities.',
  array['Chiller Diagnostics', 'VRF Installation', 'Compressor Overhaul', 'MEP Maintenance'],
  '8 Weeks (80 Hours)',
  'Master Tech. Rashid Ali',
  'Weekends • 9:00 AM - 2:00 PM',
  'Physical',
  'Karachi MEP Workshop',
  'PKR 25,000 (Subsidy Available)',
  'HVAC technicians with 1+ years experience',
  25,
  'Certified Commercial MEP Technician Diploma',
  'published',
  true
),
(
  'Certified 6G High-Pressure Pipe Welding',
  'Metal & Fabrication',
  'Intensive 6G TIG and SMAW pipe welding training adhering to ASME Section IX standards, preparing certified craftsmen for oil & gas contracts.',
  array['6G TIG Welding', 'SMAW High Pressure', 'ASME Section IX', 'Radiographic Quality'],
  '6 Weeks (60 Hours)',
  'Ustad Farooq Shah',
  'Daily Morning • 8:00 AM - 12:00 PM',
  'Physical',
  'Rawalpindi Heavy Fabrication Lab',
  'Direct Enterprise Sponsorship',
  'Experienced welders seeking 6G certification',
  20,
  'ASME Section IX Certified 6G Welder Badge',
  'published',
  true
)
on conflict do nothing;

-- 6. Enable Row Level Security
alter table institution_profiles enable row level security;
alter table courses enable row level security;
alter table course_lessons enable row level security;
alter table course_enrollments enable row level security;

-- Policies for public catalog read
create policy courses_public_read on courses
  for select using (status = 'published' or current_setting('app.is_admin', true) = 'true' or institution_id = nullif(current_setting('app.user_id', true), '')::uuid);

create policy course_lessons_read on course_lessons
  for select using (true);

create policy institution_profiles_read on institution_profiles
  for select using (true);

