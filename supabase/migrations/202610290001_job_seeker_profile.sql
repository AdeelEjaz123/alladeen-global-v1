create schema if not exists private;

create table if not exists public.platform_user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'agent')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

alter table public.platform_user_roles enable row level security;
revoke all on public.platform_user_roles from anon, authenticated;

create or replace function private.has_role(target_user_id uuid, target_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.platform_user_roles
    where user_id = target_user_id
      and role = target_role
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_role(auth.uid(), 'admin');
$$;

revoke all on function private.has_role(uuid, text) from public, anon;
revoke all on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.has_role(uuid, text) to authenticated;
grant execute on function private.is_admin() to authenticated;

create table if not exists public.professional_titles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.profile_skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.skill_categories (id) on delete restrict,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category_id, name)
);

insert into public.professional_titles (name)
values
  ('Electrician'),
  ('Welder'),
  ('HVAC Technician'),
  ('Plumber'),
  ('Civil Engineer'),
  ('Construction Supervisor'),
  ('Driver'),
  ('Accountant'),
  ('Software Developer'),
  ('Other')
on conflict (name) do nothing;

insert into public.skill_categories (name)
values ('Construction'), ('Electrical'), ('Mechanical'), ('Transport'), ('Healthcare'), ('Technology'), ('Other')
on conflict (name) do nothing;

insert into public.profile_skills (category_id, name)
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
join public.skill_categories categories on categories.name = skills.category_name
on conflict (category_id, name) do nothing;

create table if not exists public.job_seeker_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  profile_data jsonb not null default '{}'::jsonb check (jsonb_typeof(profile_data) = 'object'),
  review_status text not null default 'draft'
    check (review_status in ('draft', 'pending_review', 'corrections_requested', 'approved')),
  review_note text,
  verified_at timestamptz,
  constraint job_seeker_profile_approval_consistency_check
    check ((review_status = 'approved') = (verified_at is not null)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_seeker_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  document_type text not null check (document_type in (
    'profile_photo',
    'cv',
    'national_id_front',
    'national_id_back',
    'police_certificate',
    'family_registration_certificate',
    'medical_certificate',
    'passport',
    'education_certificate',
    'experience_certificate',
    'professional_certificate',
    'driving_licence'
  )),
  storage_path text not null unique,
  file_name text not null,
  content_type text not null,
  file_size bigint not null check (file_size between 1 and 15728640),
  constraint job_seeker_documents_content_type_check check (content_type in (
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )),
  review_status text not null default 'pending_review'
    check (review_status in ('pending_review', 'approved', 'corrections_requested', 'rejected')),
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint job_seeker_document_review_consistency_check
    check ((review_status = 'pending_review') = (reviewed_at is null))
);

create index if not exists job_seeker_documents_user_type_created_idx
  on public.job_seeker_documents (user_id, document_type, created_at desc);

create table if not exists public.job_seeker_agent_links (
  candidate_id uuid primary key references public.job_seeker_profiles (user_id) on delete cascade,
  agent_id uuid not null references auth.users (id) on delete restrict,
  linked_at timestamptz not null default now()
);

alter table public.professional_titles enable row level security;
alter table public.skill_categories enable row level security;
alter table public.profile_skills enable row level security;
alter table public.job_seeker_profiles enable row level security;
alter table public.job_seeker_documents enable row level security;
alter table public.job_seeker_agent_links enable row level security;

grant select, insert, update, delete on public.professional_titles to authenticated;
grant select, insert, update, delete on public.skill_categories to authenticated;
grant select, insert, update, delete on public.profile_skills to authenticated;
grant select on public.job_seeker_profiles to authenticated;
grant select, insert, update, delete on public.job_seeker_documents to authenticated;
grant select on public.job_seeker_agent_links to authenticated;

create policy "Signed-in users can read active professional titles"
on public.professional_titles for select to authenticated
using (is_active or private.is_admin());
create policy "Admins manage professional titles"
on public.professional_titles for all to authenticated
using (private.is_admin()) with check (private.is_admin());

create policy "Signed-in users can read active skill categories"
on public.skill_categories for select to authenticated
using (is_active or private.is_admin());
create policy "Admins manage skill categories"
on public.skill_categories for all to authenticated
using (private.is_admin()) with check (private.is_admin());

create policy "Signed-in users can read active skills"
on public.profile_skills for select to authenticated
using (is_active or private.is_admin());
create policy "Admins manage skills"
on public.profile_skills for all to authenticated
using (private.is_admin()) with check (private.is_admin());

create policy "Candidates and admins read job seeker profiles"
on public.job_seeker_profiles for select to authenticated
using (user_id = auth.uid() or private.is_admin());
create policy "Candidates create their own job seeker profile"
on public.job_seeker_profiles for insert to authenticated
with check (user_id = auth.uid());
create policy "Candidates and admins update job seeker profiles"
on public.job_seeker_profiles for update to authenticated
using (user_id = auth.uid() or private.is_admin())
with check (user_id = auth.uid() or private.is_admin());
create policy "Candidates and admins delete job seeker profiles"
on public.job_seeker_profiles for delete to authenticated
using (user_id = auth.uid() or private.is_admin());

create policy "Candidates and admins read job seeker documents"
on public.job_seeker_documents for select to authenticated
using (user_id = auth.uid() or private.is_admin());
create policy "Candidates upload their own document metadata"
on public.job_seeker_documents for insert to authenticated
with check (
  user_id = auth.uid()
  and review_status = 'pending_review'
  and review_note is null
  and reviewed_at is null
  and split_part(storage_path, '/', 1) = auth.uid()::text
);
create policy "Admins review job seeker documents"
on public.job_seeker_documents for update to authenticated
using (private.is_admin()) with check (private.is_admin());
create policy "Candidates and admins delete job seeker documents"
on public.job_seeker_documents for delete to authenticated
using (user_id = auth.uid() or private.is_admin());

create policy "Candidates and linked agents read their link"
on public.job_seeker_agent_links for select to authenticated
using (
  candidate_id = auth.uid()
  or (agent_id = auth.uid() and private.has_role(auth.uid(), 'agent'))
  or private.is_admin()
);

create or replace function private.protect_job_seeker_profile()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  dob_text text;
  dob date;
  candidate_age integer;
  is_submission boolean := false;
  is_system_reset boolean := false;
begin
  new.updated_at := now();

  if tg_op = 'INSERT' and not private.is_admin() then
    new.review_status := 'draft';
    new.review_note := null;
    new.verified_at := null;
  end if;

  if tg_op = 'UPDATE'
    and old.user_id = auth.uid()
    and not private.is_admin()
  then
    is_submission := new.review_status = 'pending_review'
      and old.review_status in ('draft', 'corrections_requested')
      and new.review_note is null
      and new.verified_at is not distinct from old.verified_at;
    is_system_reset := new.review_status = 'draft'
      and old.review_status in ('pending_review', 'corrections_requested', 'approved')
      and new.review_note is null
      and new.verified_at is null;

    if new.user_id is distinct from old.user_id
      or new.created_at is distinct from old.created_at
      or (
        new.review_note is distinct from old.review_note
        and not is_submission
        and not is_system_reset
      )
      or (
        new.verified_at is distinct from old.verified_at
        and not is_system_reset
      )
    then
      raise exception 'Profile review fields are managed by an administrator.';
    end if;

    if new.review_status is distinct from old.review_status
      and not is_submission
      and not is_system_reset
    then
      raise exception 'Profile review status is managed by an administrator.';
    end if;

    if new.profile_data is distinct from old.profile_data then
      new.review_status := 'draft';
      new.review_note := null;
      new.verified_at := null;
    end if;
  end if;

  dob_text := nullif(btrim(new.profile_data #>> '{personal,date_of_birth}'), '');
  if dob_text is not null then
    begin
      dob := dob_text::date;
    exception when others then
      raise exception 'Date of birth must be a valid date.';
    end;
    candidate_age := date_part('year', age(current_date, dob));
    if candidate_age < 18 or candidate_age > 50 then
      raise exception 'Job Seeker age must be between 18 and 50.';
    end if;
  end if;

  return new;
end;
$$;

create or replace function private.validate_job_seeker_profile_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  required_document text;
  latest_document_status text;
begin
  if new.review_status <> 'approved' then
    return new;
  end if;

  if nullif(btrim(new.profile_data #>> '{personal,full_name}'), '') is null
    or nullif(btrim(new.profile_data #>> '{personal,father_name}'), '') is null
    or nullif(btrim(new.profile_data #>> '{personal,date_of_birth}'), '') is null
    or nullif(btrim(new.profile_data #>> '{personal,gender}'), '') is null
    or nullif(btrim(new.profile_data #>> '{personal,nationality}'), '') is null
    or nullif(btrim(new.profile_data #>> '{personal,marital_status}'), '') is null
    or nullif(btrim(new.profile_data #>> '{personal,national_id}'), '') is null
    or nullif(btrim(new.profile_data #>> '{contact,email}'), '') is null
    or nullif(btrim(new.profile_data #>> '{contact,primary_phone}'), '') is null
    or nullif(btrim(new.profile_data #>> '{contact,current_country}'), '') is null
    or nullif(btrim(new.profile_data #>> '{contact,current_city}'), '') is null
    or nullif(btrim(new.profile_data #>> '{professional,professional_title_id}'), '') is null
    or nullif(btrim(new.profile_data #>> '{professional,primary_occupation}'), '') is null
    or not exists (
      select 1
      from jsonb_array_elements(coalesce(new.profile_data->'skills', '[]'::jsonb)) as candidate_skill(value)
      where nullif(candidate_skill.value->>'skill_id', '') is not null
        and candidate_skill.value->>'primary' = 'true'
        and candidate_skill.value->>'proficiency' in ('Beginner', 'Intermediate', 'Advanced', 'Expert')
    )
  then
    raise exception 'The profile is incomplete and cannot be approved.';
  end if;

  if not exists (
    select 1
    from public.professional_titles
    where id::text = new.profile_data #>> '{professional,professional_title_id}'
      and is_active
  ) then
    raise exception 'An active professional title is required for approval.';
  end if;

  foreach required_document in array array[
    'profile_photo', 'cv', 'national_id_front', 'national_id_back',
    'police_certificate', 'family_registration_certificate', 'medical_certificate'
  ] loop
    select review_status into latest_document_status
    from public.job_seeker_documents
    where user_id = new.user_id
      and document_type = required_document
    order by created_at desc
    limit 1;
    if latest_document_status is distinct from 'approved' then
      raise exception 'All latest required profile documents must be approved first.';
    end if;
  end loop;

  return new;
end;
$$;

create or replace function private.protect_job_seeker_document_review()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.user_id = auth.uid() and not private.is_admin() then
    raise exception 'Document review fields are managed by an administrator.';
  end if;

  if tg_op = 'INSERT' and not private.is_admin() then
    new.review_status := 'pending_review';
    new.review_note := null;
    new.reviewed_at := null;
  end if;

  return new;
end;
$$;

create trigger protect_job_seeker_profile
before insert or update on public.job_seeker_profiles
for each row execute function private.protect_job_seeker_profile();

create trigger validate_job_seeker_profile_approval
before insert or update on public.job_seeker_profiles
for each row execute function private.validate_job_seeker_profile_approval();

create trigger protect_job_seeker_document_review
before insert or update on public.job_seeker_documents
for each row execute function private.protect_job_seeker_document_review();

create or replace function public.save_job_seeker_profile_section(section_name text, section_data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  expected_type text;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required.';
  end if;

  if section_name not in (
    'personal', 'passport', 'contact', 'professional', 'skills',
    'work_experience', 'education', 'certifications', 'languages', 'job_preferences'
  ) then
    raise exception 'Unknown profile section.';
  end if;

  expected_type := case
    when section_name in ('skills', 'work_experience', 'education', 'certifications', 'languages') then 'array'
    else 'object'
  end;
  if section_data is null or jsonb_typeof(section_data) <> expected_type then
    raise exception 'Profile section data has an invalid shape.';
  end if;

  if section_name = 'professional'
    and nullif(section_data->>'professional_title_id', '') is not null
    and not exists (
      select 1
      from public.professional_titles
      where id::text = section_data->>'professional_title_id'
        and is_active
    )
  then
    raise exception 'Select a current professional title from the approved list.';
  end if;

  if section_name = 'skills' and exists (
    select 1
    from jsonb_array_elements(section_data) as selected_skill(value)
    where nullif(selected_skill.value->>'skill_id', '') is not null
      and not exists (
        select 1
        from public.profile_skills
        where id::text = selected_skill.value->>'skill_id'
          and category_id::text = selected_skill.value->>'category_id'
          and is_active
      )
  ) then
    raise exception 'Choose each skill from its selected active skill category.';
  end if;

  if section_name = 'skills' and exists (
    select 1
    from jsonb_array_elements(section_data) as selected_skill(value)
    where selected_skill.value->>'primary' = 'true'
      and (
        nullif(selected_skill.value->>'skill_id', '') is null
        or selected_skill.value->>'proficiency' not in ('Beginner', 'Intermediate', 'Advanced', 'Expert')
      )
  ) then
    raise exception 'Choose an active skill and proficiency for each primary skill.';
  end if;

  insert into public.job_seeker_profiles (user_id, profile_data)
  values (auth.uid(), jsonb_build_object(section_name, section_data))
  on conflict (user_id) do update
  set profile_data = public.job_seeker_profiles.profile_data
      || jsonb_build_object(section_name, section_data);
end;
$$;

revoke all on function public.save_job_seeker_profile_section(text, jsonb) from public, anon;
grant execute on function public.save_job_seeker_profile_section(text, jsonb) to authenticated;

create or replace function public.submit_job_seeker_profile()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  candidate_profile public.job_seeker_profiles%rowtype;
  required_document text;
  latest_document_status text;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required.';
  end if;

  select * into candidate_profile
  from public.job_seeker_profiles
  where user_id = auth.uid();

  if not found then
    raise exception 'Save your profile before submitting it for review.';
  end if;

  if nullif(btrim(candidate_profile.profile_data #>> '{personal,full_name}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{personal,father_name}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{personal,date_of_birth}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{personal,gender}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{personal,nationality}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{personal,marital_status}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{personal,national_id}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{contact,email}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{contact,primary_phone}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{contact,current_country}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{contact,current_city}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{professional,professional_title_id}'), '') is null
    or nullif(btrim(candidate_profile.profile_data #>> '{professional,primary_occupation}'), '') is null
    or not exists (
      select 1
      from jsonb_array_elements(coalesce(candidate_profile.profile_data->'skills', '[]'::jsonb)) as candidate_skill(value)
      where nullif(candidate_skill.value->>'skill_id', '') is not null
        and candidate_skill.value->>'primary' = 'true'
    )
  then
    raise exception 'Complete the required profile sections before submitting.';
  end if;

  if not exists (
    select 1
    from public.professional_titles
    where id::text = candidate_profile.profile_data #>> '{professional,professional_title_id}'
      and is_active
  ) then
    raise exception 'Select an active professional title before submitting.';
  end if;

  foreach required_document in array array[
    'profile_photo', 'cv', 'national_id_front', 'national_id_back',
    'police_certificate', 'family_registration_certificate', 'medical_certificate'
  ] loop
    select review_status into latest_document_status
    from public.job_seeker_documents
    where user_id = auth.uid()
      and document_type = required_document
    order by created_at desc
    limit 1;
    if latest_document_status is null or latest_document_status = 'rejected' then
      raise exception 'Upload all required profile documents before submitting.';
    end if;
  end loop;

  update public.job_seeker_profiles
  set review_status = 'pending_review', review_note = null
  where user_id = auth.uid();
end;
$$;

revoke all on function public.submit_job_seeker_profile() from public, anon;
grant execute on function public.submit_job_seeker_profile() to authenticated;

create or replace function private.invalidate_profile_approval_on_document_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected_user uuid;
begin
  if tg_op = 'DELETE' then
    affected_user := old.user_id;
  else
    affected_user := new.user_id;
  end if;

  if (tg_op = 'DELETE' and old.document_type in (
    'profile_photo', 'cv', 'national_id_front', 'national_id_back',
    'police_certificate', 'family_registration_certificate', 'medical_certificate'
  )) or (tg_op = 'INSERT' and new.document_type in (
    'profile_photo', 'cv', 'national_id_front', 'national_id_back',
    'police_certificate', 'family_registration_certificate', 'medical_certificate'
  )) then
    update public.job_seeker_profiles
    set verified_at = null, review_status = 'draft', review_note = null
    where user_id = affected_user
      and (
        verified_at is not null
        or review_status in ('approved', 'pending_review', 'corrections_requested')
      );
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger invalidate_profile_approval_on_document_change
after insert or delete on public.job_seeker_documents
for each row execute function private.invalidate_profile_approval_on_document_change();

create or replace view public.agent_linked_job_seeker_profiles
with (security_barrier = true)
as
select
  profiles.user_id as candidate_id,
  profiles.profile_data #>> '{personal,full_name}' as full_name,
  profiles.profile_data #>> '{professional,primary_occupation}' as primary_occupation,
  titles.name as professional_title,
  profiles.profile_data #>> '{professional,industry}' as industry,
  profiles.profile_data #>> '{professional,summary}' as professional_summary,
  profiles.profile_data #>> '{contact,current_country}' as current_country,
  profiles.profile_data #>> '{contact,current_city}' as current_city,
  links.linked_at
from public.job_seeker_agent_links links
join public.job_seeker_profiles profiles on profiles.user_id = links.candidate_id
left join public.professional_titles titles
  on titles.id::text = profiles.profile_data #>> '{professional,professional_title_id}'
where links.agent_id = auth.uid()
  and private.has_role(auth.uid(), 'agent');

revoke all on public.agent_linked_job_seeker_profiles from public, anon;
grant select on public.agent_linked_job_seeker_profiles to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'job-seeker-documents',
  'job-seeker-documents',
  false,
  15728640,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Candidates and admins read private job seeker files"
on storage.objects for select to authenticated
using (
  bucket_id = 'job-seeker-documents'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or private.is_admin()
  )
);

create policy "Candidates upload files to their own private folder"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'job-seeker-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Candidates update files in their own private folder"
on storage.objects for update to authenticated
using (
  bucket_id = 'job-seeker-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'job-seeker-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Candidates and admins delete private job seeker files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'job-seeker-documents'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or private.is_admin()
  )
);
