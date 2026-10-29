create table if not exists public.additional_role_grants (
  user_id uuid not null references auth.users (id) on delete cascade,
  role_type text not null check (role_type in ('agent', 'employer', 'training_institution')),
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz not null default now(),
  primary key (user_id, role_type)
);

alter table public.additional_role_grants enable row level security;
grant select on public.additional_role_grants to authenticated;

create policy "Users and admins read approved additional roles"
on public.additional_role_grants for select to authenticated
using (user_id = auth.uid() or private.is_admin());

create table if not exists public.additional_role_requests (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users (id) on delete cascade,
  role_type text not null check (role_type in ('agent', 'employer', 'training_institution')),
  form_data jsonb not null default '{}'::jsonb check (jsonb_typeof(form_data) = 'object'),
  status text not null default 'draft'
    check (status in ('draft', 'submitted', 'under_review', 'approved', 'rejected')),
  submitted_at timestamptz,
  reviewer_id uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  review_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint additional_role_request_review_consistency_check
    check (
      (status in ('approved', 'rejected')) = (reviewed_at is not null)
      and (status not in ('approved', 'rejected') or reviewer_id is not null)
    )
);

create unique index if not exists additional_role_requests_one_active_per_role_idx
  on public.additional_role_requests (applicant_id, role_type)
  where status in ('submitted', 'under_review', 'approved');
create index if not exists additional_role_requests_applicant_updated_idx
  on public.additional_role_requests (applicant_id, updated_at desc);

alter table public.additional_role_requests enable row level security;
grant select on public.additional_role_requests to authenticated;

create policy "Applicants and admins read additional role requests"
on public.additional_role_requests for select to authenticated
using (applicant_id = auth.uid() or private.is_admin());

create table if not exists public.additional_role_request_history (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.additional_role_requests (id) on delete cascade,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (action in ('draft_saved', 'submitted', 'resubmitted', 'under_review', 'approved', 'rejected')),
  previous_status text,
  new_status text not null,
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists additional_role_request_history_request_created_idx
  on public.additional_role_request_history (request_id, created_at desc);

alter table public.additional_role_request_history enable row level security;
grant select on public.additional_role_request_history to authenticated;

create policy "Applicants and admins read additional role request history"
on public.additional_role_request_history for select to authenticated
using (
  private.is_admin()
  or exists (
    select 1
    from public.additional_role_requests requests
    where requests.id = request_id
      and requests.applicant_id = auth.uid()
  )
);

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
      and (
        target_user_id = auth.uid()
        or exists (
          select 1
          from public.platform_user_roles current_user_roles
          where current_user_roles.user_id = auth.uid()
            and current_user_roles.role = 'admin'
        )
      )
  ) or exists (
    select 1
    from public.additional_role_grants
    where user_id = target_user_id
      and role_type = target_role
      and (
        target_user_id = auth.uid()
        or exists (
          select 1
          from public.platform_user_roles current_user_roles
          where current_user_roles.user_id = auth.uid()
            and current_user_roles.role = 'admin'
        )
      )
  );
$$;

revoke all on function private.has_role(uuid, text) from public, anon;
grant execute on function private.has_role(uuid, text) to authenticated;

create or replace function private.set_additional_role_request_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger set_additional_role_request_updated_at
before update on public.additional_role_requests
for each row execute function private.set_additional_role_request_updated_at();

create or replace function public.save_additional_role_request(
  request_id uuid,
  requested_role text,
  request_data jsonb,
  submit_request boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_request public.additional_role_requests%rowtype;
  saved_request_id uuid := coalesce(request_id, gen_random_uuid());
  next_status text;
  history_action text;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required.';
  end if;

  if requested_role is null or requested_role not in ('agent', 'employer', 'training_institution') then
    raise exception 'Choose a supported additional role.';
  end if;

  if request_data is null or jsonb_typeof(request_data) <> 'object' then
    raise exception 'Application data has an invalid shape.';
  end if;

  select * into existing_request
  from public.additional_role_requests
  where id = saved_request_id
    and applicant_id = auth.uid()
  for update;

  if found then
    if existing_request.role_type <> requested_role then
      raise exception 'The application role cannot be changed.';
    end if;
    if existing_request.status not in ('draft', 'rejected') then
      raise exception 'This application cannot be edited in its current status.';
    end if;
  elsif exists (
    select 1
    from public.additional_role_grants
    where user_id = auth.uid()
      and role_type = requested_role
  ) then
    raise exception 'This role has already been approved for your account.';
  elsif exists (
    select 1
    from public.additional_role_requests
    where applicant_id = auth.uid()
      and role_type = requested_role
      and status in ('submitted', 'under_review', 'approved')
  ) then
    raise exception 'You already have an active application for this role.';
  else
    insert into public.additional_role_requests (id, applicant_id, role_type)
    values (saved_request_id, auth.uid(), requested_role);
  end if;

  if submit_request then
    if requested_role = 'agent' and (
      nullif(btrim(request_data->>'full_name'), '') is null
      or nullif(btrim(request_data->>'email'), '') is null
      or nullif(btrim(request_data->>'phone'), '') is null
      or nullif(btrim(request_data->>'current_country'), '') is null
      or nullif(btrim(request_data->>'current_city'), '') is null
      or nullif(btrim(request_data->>'experience'), '') is null
      or nullif(btrim(request_data->>'areas_of_operation'), '') is null
    ) then
      raise exception 'Complete all required Agent application fields before submitting.';
    elsif requested_role = 'employer' and (
      nullif(btrim(request_data->>'employer_type'), '') is null
      or nullif(btrim(request_data->>'organization_name'), '') is null
      or nullif(btrim(request_data->>'representative_name'), '') is null
      or nullif(btrim(request_data->>'contact_email'), '') is null
      or nullif(btrim(request_data->>'contact_phone'), '') is null
      or nullif(btrim(request_data->>'country'), '') is null
      or nullif(btrim(request_data->>'city'), '') is null
    ) then
      raise exception 'Complete all required Employer application fields before submitting.';
    elsif requested_role = 'training_institution' and (
      nullif(btrim(request_data->>'institution_name'), '') is null
      or nullif(btrim(request_data->>'institution_type'), '') is null
      or nullif(btrim(request_data->>'registration_details'), '') is null
      or nullif(btrim(request_data->>'description'), '') is null
      or nullif(btrim(request_data->>'country'), '') is null
      or nullif(btrim(request_data->>'city'), '') is null
      or nullif(btrim(request_data->>'contact_person'), '') is null
      or nullif(btrim(request_data->>'contact_email'), '') is null
      or nullif(btrim(request_data->>'contact_phone'), '') is null
    ) then
      raise exception 'Complete all required Training Institution application fields before submitting.';
    end if;
  end if;

  next_status := case when submit_request then 'submitted' else 'draft' end;
  history_action := case
    when not submit_request then 'draft_saved'
    when existing_request.status = 'rejected' then 'resubmitted'
    else 'submitted'
  end;

  update public.additional_role_requests
  set form_data = request_data,
      status = next_status,
      submitted_at = case when submit_request then now() else submitted_at end,
      reviewer_id = null,
      reviewed_at = null,
      review_reason = null
  where id = saved_request_id
    and applicant_id = auth.uid();

  insert into public.additional_role_request_history (
    request_id, actor_id, action, previous_status, new_status
  )
  values (
    saved_request_id,
    auth.uid(),
    history_action,
    case when existing_request.id is null then null else existing_request.status end,
    next_status
  );

  return saved_request_id;
end;
$$;

revoke all on function public.save_additional_role_request(uuid, text, jsonb, boolean) from public, anon;
grant execute on function public.save_additional_role_request(uuid, text, jsonb, boolean) to authenticated;

create or replace function public.review_additional_role_request(
  request_id uuid,
  decision text,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_request public.additional_role_requests%rowtype;
begin
  if not private.is_admin() then
    raise exception 'Only an authorized Admin can review additional role requests.';
  end if;

  if decision is null or decision not in ('under_review', 'approved', 'rejected') then
    raise exception 'Choose under_review, approved, or rejected.';
  end if;

  if decision = 'rejected' and nullif(btrim(reason), '') is null then
    raise exception 'A reason is required when rejecting an application.';
  end if;

  select * into target_request
  from public.additional_role_requests
  where id = request_id
  for update;

  if not found or target_request.status not in ('submitted', 'under_review') then
    raise exception 'Only submitted applications can be reviewed.';
  end if;

  if decision = 'approved' then
    insert into public.additional_role_grants (user_id, role_type, approved_by)
    values (target_request.applicant_id, target_request.role_type, auth.uid())
    on conflict (user_id, role_type) do nothing;
  end if;

  update public.additional_role_requests
  set status = decision,
      reviewer_id = auth.uid(),
      reviewed_at = case when decision in ('approved', 'rejected') then now() else null end,
      review_reason = nullif(btrim(reason), '')
  where id = request_id;

  insert into public.additional_role_request_history (
    request_id, actor_id, action, previous_status, new_status, reason
  )
  values (
    request_id,
    auth.uid(),
    decision,
    target_request.status,
    decision,
    nullif(btrim(reason), '')
  );
end;
$$;

revoke all on function public.review_additional_role_request(uuid, text, text) from public, anon;
grant execute on function public.review_additional_role_request(uuid, text, text) to authenticated;

create or replace function public.review_job_seeker_document(
  target_document_id uuid,
  decision text,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Only an authorized Admin can review Job Seeker documents.';
  end if;

  if decision is null or decision not in ('approved', 'corrections_requested', 'rejected') then
    raise exception 'Choose approved, corrections_requested, or rejected.';
  end if;

  if decision in ('corrections_requested', 'rejected') and nullif(btrim(reason), '') is null then
    raise exception 'A reason is required when requesting changes or rejecting a document.';
  end if;

  update public.job_seeker_documents
  set review_status = decision,
      review_note = nullif(btrim(reason), ''),
      reviewed_at = now()
  where id = target_document_id;

  if not found then
    raise exception 'The Job Seeker document was not found.';
  end if;
end;
$$;

revoke all on function public.review_job_seeker_document(uuid, text, text) from public, anon;
grant execute on function public.review_job_seeker_document(uuid, text, text) to authenticated;

create or replace function public.review_job_seeker_profile(
  target_user_id uuid,
  decision text,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Only an authorized Admin can review Job Seeker profiles.';
  end if;

  if decision is null or decision not in ('approved', 'corrections_requested') then
    raise exception 'Choose approved or corrections_requested.';
  end if;

  if decision = 'corrections_requested' and nullif(btrim(reason), '') is null then
    raise exception 'A reason is required when requesting profile changes.';
  end if;

  update public.job_seeker_profiles
  set review_status = decision,
      review_note = nullif(btrim(reason), ''),
      verified_at = case when decision = 'approved' then now() else null end
  where user_id = target_user_id
    and review_status in ('pending_review', 'corrections_requested');

  if not found then
    raise exception 'The Job Seeker profile is not awaiting review.';
  end if;
end;
$$;

revoke all on function public.review_job_seeker_profile(uuid, text, text) from public, anon;
grant execute on function public.review_job_seeker_profile(uuid, text, text) to authenticated;

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid references auth.users (id) on delete set null,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  previous_state jsonb,
  new_state jsonb,
  actor_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc);

alter table public.admin_audit_log enable row level security;
grant select on public.admin_audit_log to authenticated;

create policy "Admins read platform audit history"
on public.admin_audit_log for select to authenticated
using (private.is_admin());

create or replace function private.audit_platform_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user uuid;
  target_id text;
  before_state jsonb;
  after_state jsonb;
  change_action text;
begin
  if tg_table_name = 'job_seeker_profiles' then
    target_user := coalesce(new.user_id, old.user_id);
    target_id := target_user::text;
    if tg_op <> 'INSERT' then
      before_state := jsonb_build_object(
        'review_status', old.review_status,
        'verified_at', old.verified_at
      );
    end if;
    if tg_op <> 'DELETE' then
      after_state := jsonb_build_object(
        'review_status', new.review_status,
        'verified_at', new.verified_at
      );
    end if;
    change_action := 'profile_verification_review';
  elsif tg_table_name = 'job_seeker_documents' then
    target_user := coalesce(new.user_id, old.user_id);
    target_id := coalesce(new.id, old.id)::text;
    if tg_op <> 'INSERT' then
      before_state := jsonb_build_object(
        'document_type', old.document_type,
        'review_status', old.review_status,
        'reviewed_at', old.reviewed_at
      );
    end if;
    if tg_op <> 'DELETE' then
      after_state := jsonb_build_object(
        'document_type', new.document_type,
        'review_status', new.review_status,
        'reviewed_at', new.reviewed_at
      );
    end if;
    change_action := 'document_verification_review';
  elsif tg_table_name = 'platform_user_roles' then
    target_user := coalesce(new.user_id, old.user_id);
    target_id := target_user::text || ':' || coalesce(new.role, old.role);
    if tg_op <> 'INSERT' then
      before_state := jsonb_build_object('role', old.role);
    end if;
    if tg_op <> 'DELETE' then
      after_state := jsonb_build_object('role', new.role);
    end if;
    change_action := 'platform_role_permission_change';
  elsif tg_table_name = 'additional_role_grants' then
    target_user := coalesce(new.user_id, old.user_id);
    target_id := target_user::text || ':' || coalesce(new.role_type, old.role_type);
    if tg_op <> 'INSERT' then
      before_state := jsonb_build_object(
        'role_type', old.role_type,
        'approved_by', old.approved_by,
        'approved_at', old.approved_at
      );
    end if;
    if tg_op <> 'DELETE' then
      after_state := jsonb_build_object(
        'role_type', new.role_type,
        'approved_by', new.approved_by,
        'approved_at', new.approved_at
      );
    end if;
    change_action := 'additional_role_permission_change';
  elsif tg_table_name = 'job_seeker_agent_links' then
    target_user := coalesce(new.candidate_id, old.candidate_id);
    target_id := target_user::text;
    if tg_op <> 'INSERT' then
      before_state := jsonb_build_object('agent_id', old.agent_id);
    end if;
    if tg_op <> 'DELETE' then
      after_state := jsonb_build_object('agent_id', new.agent_id);
    end if;
    change_action := 'agent_candidate_link_change';
  end if;

  if before_state is distinct from after_state then
    insert into public.admin_audit_log (
      target_user_id, entity_type, entity_id, action,
      previous_state, new_state, actor_id
    )
    values (
      target_user,
      tg_table_name,
      target_id,
      change_action,
      before_state,
      after_state,
      auth.uid()
    );
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger audit_job_seeker_profile_reviews
after insert or update or delete on public.job_seeker_profiles
for each row execute function private.audit_platform_change();

create trigger audit_job_seeker_document_reviews
after insert or update or delete on public.job_seeker_documents
for each row execute function private.audit_platform_change();

create trigger audit_platform_user_role_changes
after insert or update or delete on public.platform_user_roles
for each row execute function private.audit_platform_change();

create trigger audit_additional_role_grant_changes
after insert or update or delete on public.additional_role_grants
for each row execute function private.audit_platform_change();

create trigger audit_agent_link_changes
after insert or update or delete on public.job_seeker_agent_links
for each row execute function private.audit_platform_change();

revoke all on function private.set_additional_role_request_updated_at() from public, anon, authenticated;
revoke all on function private.audit_platform_change() from public, anon, authenticated;
