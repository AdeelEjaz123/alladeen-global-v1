-- 007_sync_profile_approval_trigger.sql
-- Ensure profile approval validation checks only the 4 mandatory documents:
-- profile_photo, cv, national_id_front, national_id_back

CREATE OR REPLACE FUNCTION private.validate_job_seeker_profile_approval()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    'profile_photo', 'cv', 'national_id_front', 'national_id_back'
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
$function$;
