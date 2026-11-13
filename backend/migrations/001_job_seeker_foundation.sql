create table if not exists schema_migrations (
  name text primary key,
  checksum text not null,
  applied_at timestamptz not null default now()
);

create table if not exists platform_admins (
  user_id uuid primary key,
  created_at timestamptz not null default now()
);
alter table platform_admins enable row level security;
create policy platform_admins_self_or_admin_read on platform_admins
  for select using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );

create table if not exists professional_titles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists profile_skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references skill_categories (id) on delete restrict,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category_id, name)
);

insert into professional_titles (name) values
  ('Electrician'), ('Welder'), ('HVAC Technician'), ('Plumber'), ('Civil Engineer'),
  ('Construction Supervisor'), ('Driver'), ('Accountant'), ('Software Developer'), ('Other')
on conflict (name) do nothing;

insert into skill_categories (name) values
  ('Construction'), ('Electrical'), ('Mechanical'), ('Transport'),
  ('Healthcare'), ('Technology'), ('Other')
on conflict (name) do nothing;

insert into profile_skills (category_id, name)
select categories.id, skills.name
from (values
  ('Construction', 'Masonry'),
  ('Construction', 'Carpentry'),
  ('Construction', 'Scaffolding'),
  ('Electrical', 'Electrical installation'),
  ('Electrical', 'Industrial wiring'),
  ('Electrical', 'Electrical maintenance'),
  ('Mechanical', 'Welding'),
  ('Mechanical', 'HVAC maintenance'),
  ('Mechanical', 'Pipe fitting'),
  ('Transport', 'Heavy vehicle driving'),
  ('Transport', 'Forklift operation'),
  ('Healthcare', 'Patient care'),
  ('Technology', 'Web development'),
  ('Technology', 'IT support'),
  ('Other', 'Communication')
) as skills(category_name, name)
join skill_categories categories on categories.name = skills.category_name
on conflict (category_id, name) do nothing;

create table if not exists job_seeker_profiles (
  user_id uuid primary key,
  profile_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(profile_data) = 'object'),
  review_status text not null default 'draft'
    check (review_status in ('draft', 'pending_review', 'corrections_requested', 'approved')),
  review_note text,
  verified_at timestamptz,
  reviewer_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((review_status = 'approved') = (verified_at is not null)),
  check (review_status not in ('approved', 'corrections_requested') or reviewer_id is not null)
);
alter table job_seeker_profiles enable row level security;
create policy job_seeker_profiles_owner_or_admin_read on job_seeker_profiles
  for select using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy job_seeker_profiles_owner_insert on job_seeker_profiles
  for insert with check (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
  );
create policy job_seeker_profiles_owner_or_admin_update on job_seeker_profiles
  for update using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  ) with check (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );

create table if not exists job_seeker_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  document_type text not null check (document_type in (
    'profile_photo', 'cv', 'national_id_front', 'national_id_back',
    'police_certificate', 'family_registration_certificate', 'medical_certificate',
    'passport', 'education_certificate', 'experience_certificate',
    'professional_certificate', 'driving_licence'
  )),
  storage_key text not null unique,
  file_name text not null check (length(file_name) between 1 and 255),
  content_type text not null check (content_type in (
    'image/jpeg', 'image/png', 'image/webp', 'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )),
  file_size bigint not null check (file_size between 1 and 15728640),
  review_status text not null default 'pending_review'
    check (review_status in ('pending_review', 'approved', 'corrections_requested', 'rejected')),
  review_note text,
  reviewer_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz,
  check ((review_status = 'pending_review') = (reviewed_at is null))
);
create index if not exists job_seeker_documents_user_type_updated_idx
  on job_seeker_documents (user_id, document_type, updated_at desc);
alter table job_seeker_documents enable row level security;
create policy job_seeker_documents_owner_or_admin_read on job_seeker_documents
  for select using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy job_seeker_documents_owner_insert on job_seeker_documents
  for insert with check (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
  );
create policy job_seeker_documents_owner_or_admin_update on job_seeker_documents
  for update using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  ) with check (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy job_seeker_documents_owner_or_admin_delete on job_seeker_documents
  for delete using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );

create table if not exists profile_review_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  actor_id uuid not null,
  action text not null check (action in ('submitted', 'approved', 'corrections_requested')),
  previous_status text,
  new_status text not null,
  reason text,
  created_at timestamptz not null default now()
);
alter table profile_review_history enable row level security;
create policy profile_review_history_owner_or_admin_read on profile_review_history
  for select using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy profile_review_history_owner_submission_insert on profile_review_history
  for insert with check (
    current_setting('app.is_admin', true) = 'true'
    or (
      user_id = nullif(current_setting('app.user_id', true), '')::uuid
      and actor_id = nullif(current_setting('app.user_id', true), '')::uuid
      and action = 'submitted'
    )
  );

create table if not exists document_review_history (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references job_seeker_documents (id) on delete cascade,
  user_id uuid not null,
  actor_id uuid not null,
  action text not null check (action in ('uploaded', 'replaced', 'deleted', 'approved', 'corrections_requested', 'rejected')),
  previous_status text,
  new_status text,
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists document_review_history_user_created_idx
  on document_review_history (user_id, created_at desc);
alter table document_review_history enable row level security;
create policy document_review_history_owner_or_admin_read on document_review_history
  for select using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy document_review_history_owner_upload_insert on document_review_history
  for insert with check (
    current_setting('app.is_admin', true) = 'true'
    or (
      user_id = nullif(current_setting('app.user_id', true), '')::uuid
      and actor_id = nullif(current_setting('app.user_id', true), '')::uuid
      and action in ('uploaded', 'replaced', 'deleted')
    )
  );

create table if not exists additional_role_requests (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null,
  role_type text not null check (role_type in ('agent', 'employer', 'training_institution')),
  form_data jsonb not null default '{}'::jsonb check (jsonb_typeof(form_data) = 'object'),
  status text not null default 'draft'
    check (status in ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'resubmission_required')),
  submitted_at timestamptz,
  reviewer_id uuid,
  reviewed_at timestamptz,
  review_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status in ('approved', 'rejected', 'resubmission_required')) = (reviewed_at is not null)),
  check (status not in ('approved', 'rejected', 'resubmission_required') or reviewer_id is not null)
);
create unique index if not exists additional_role_requests_one_active_per_role_idx
  on additional_role_requests (applicant_id, role_type)
  where status in ('submitted', 'under_review', 'approved');
create index if not exists additional_role_requests_applicant_updated_idx
  on additional_role_requests (applicant_id, updated_at desc);
alter table additional_role_requests enable row level security;
create policy additional_role_requests_owner_or_admin_read on additional_role_requests
  for select using (
    applicant_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy additional_role_requests_owner_insert on additional_role_requests
  for insert with check (
    applicant_id = nullif(current_setting('app.user_id', true), '')::uuid
  );
create policy additional_role_requests_owner_or_admin_update on additional_role_requests
  for update using (
    applicant_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  ) with check (
    applicant_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );

create table if not exists additional_role_request_history (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references additional_role_requests (id) on delete cascade,
  applicant_id uuid not null,
  actor_id uuid not null,
  action text not null check (action in (
    'draft_saved', 'submitted', 'resubmitted', 'under_review',
    'approved', 'rejected', 'resubmission_required'
  )),
  previous_status text,
  new_status text not null,
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists additional_role_request_history_request_created_idx
  on additional_role_request_history (request_id, created_at desc);
alter table additional_role_request_history enable row level security;
create policy additional_role_request_history_owner_or_admin_read on additional_role_request_history
  for select using (
    applicant_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy additional_role_request_history_owner_insert on additional_role_request_history
  for insert with check (
    current_setting('app.is_admin', true) = 'true'
    or (
      applicant_id = nullif(current_setting('app.user_id', true), '')::uuid
      and actor_id = nullif(current_setting('app.user_id', true), '')::uuid
    )
  );

create table if not exists additional_role_grants (
  user_id uuid not null,
  role_type text not null check (role_type in ('agent', 'employer', 'training_institution')),
  request_id uuid not null unique references additional_role_requests (id),
  approved_by uuid not null,
  approved_at timestamptz not null default now(),
  primary key (user_id, role_type)
);
alter table additional_role_grants enable row level security;
create policy additional_role_grants_owner_or_admin_read on additional_role_grants
  for select using (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    or current_setting('app.is_admin', true) = 'true'
  );
create policy additional_role_grants_admin_insert on additional_role_grants
  for insert with check (current_setting('app.is_admin', true) = 'true');
create policy additional_role_grants_admin_delete on additional_role_grants
  for delete using (current_setting('app.is_admin', true) = 'true');

create table if not exists admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  previous_state jsonb,
  new_state jsonb,
  actor_id uuid not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_log_created_idx on admin_audit_log (created_at desc);
alter table admin_audit_log enable row level security;
create policy admin_audit_log_admin_read on admin_audit_log
  for select using (current_setting('app.is_admin', true) = 'true');
create policy admin_audit_log_admin_insert on admin_audit_log
  for insert with check (current_setting('app.is_admin', true) = 'true');

create or replace function protect_job_seeker_review_fields()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  if current_setting('app.is_admin', true) = 'true' then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.review_status := 'draft';
    new.review_note := null;
    new.verified_at := null;
    new.reviewer_id := null;
    return new;
  end if;

  if new.user_id is distinct from old.user_id
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Profile ownership and review fields are managed by the server.';
  end if;

  if new.profile_data is distinct from old.profile_data then
    new.review_status := 'draft';
    new.review_note := null;
    new.verified_at := null;
    new.reviewer_id := null;
  elsif new.review_status is distinct from old.review_status then
    if new.review_status = 'draft'
      and new.review_note is null
      and new.verified_at is null
    then
      new.reviewer_id := null;
    elsif (
      new.review_status = 'pending_review'
      and old.review_status in ('draft', 'corrections_requested')
      and new.review_note is null
      and new.verified_at is not distinct from old.verified_at
    ) then
      new.reviewer_id := null;
    else
      raise exception 'Profile review status is managed by Admin.';
    end if;
  elsif new.review_note is distinct from old.review_note
    or new.verified_at is distinct from old.verified_at
    or new.reviewer_id is distinct from old.reviewer_id
  then
    raise exception 'Profile review fields are managed by Admin.';
  end if;

  return new;
end;
$$;
create trigger protect_job_seeker_review_fields
  before insert or update on job_seeker_profiles
  for each row execute function protect_job_seeker_review_fields();

create or replace function protect_job_seeker_document_review_fields()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  if current_setting('app.is_admin', true) = 'true' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.review_status := 'pending_review';
    new.review_note := null;
    new.reviewer_id := null;
    new.reviewed_at := null;
    return new;
  end if;
  if new.id is distinct from old.id
    or new.user_id is distinct from old.user_id
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Document ownership and review fields are managed by the server.';
  end if;
  if new.storage_key is distinct from old.storage_key then
    new.review_status := 'pending_review';
    new.review_note := null;
    new.reviewer_id := null;
    new.reviewed_at := null;
  elsif new.review_status is distinct from old.review_status
    or new.review_note is distinct from old.review_note
    or new.reviewer_id is distinct from old.reviewer_id
    or new.reviewed_at is distinct from old.reviewed_at
  then
    raise exception 'Document review fields are managed by Admin.';
  end if;
  return new;
end;
$$;
create trigger protect_job_seeker_document_review_fields
  before insert or update on job_seeker_documents
  for each row execute function protect_job_seeker_document_review_fields();

create or replace function protect_additional_role_request_review_fields()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  if current_setting('app.is_admin', true) = 'true' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'draft';
    new.submitted_at := null;
    new.reviewer_id := null;
    new.reviewed_at := null;
    new.review_reason := null;
    return new;
  end if;
  if new.id is distinct from old.id
    or new.applicant_id is distinct from old.applicant_id
    or new.role_type is distinct from old.role_type
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Application identity and review fields are managed by Admin.';
  end if;
  if new.status is distinct from old.status then
    if old.status in ('draft', 'rejected', 'resubmission_required')
      and new.status in ('draft', 'submitted')
    then
      if new.status = 'submitted' then new.submitted_at := now(); end if;
      new.reviewer_id := null;
      new.reviewed_at := null;
      new.review_reason := null;
    else
      raise exception 'Application review status is managed by Admin.';
    end if;
  elsif new.reviewer_id is distinct from old.reviewer_id
    or new.reviewed_at is distinct from old.reviewed_at
    or new.review_reason is distinct from old.review_reason
  then
    raise exception 'Application review fields are managed by Admin.';
  end if;
  return new;
end;
$$;
create trigger protect_additional_role_request_review_fields
  before insert or update on additional_role_requests
  for each row execute function protect_additional_role_request_review_fields();

alter table platform_admins force row level security;
alter table job_seeker_profiles force row level security;
alter table job_seeker_documents force row level security;
alter table profile_review_history force row level security;
alter table document_review_history force row level security;
alter table additional_role_requests force row level security;
alter table additional_role_request_history force row level security;
alter table additional_role_grants force row level security;
alter table admin_audit_log force row level security;
