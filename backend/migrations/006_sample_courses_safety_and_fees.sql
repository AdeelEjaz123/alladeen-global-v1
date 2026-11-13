-- Migration 006: Sample Courses Safety Labeling, Fee Configuration, and Certificate Safeguards

-- 1. Add sample and fee flag columns to courses table
alter table courses add column if not exists is_sample boolean not null default false;
alter table courses add column if not exists is_paid boolean not null default false;

-- 2. Mark seeded showcase courses as DEMO / SAMPLE ONLY
update courses set
  is_sample = true,
  title = '[DEMO SAMPLE] ' || regexp_replace(title, '^\[DEMO SAMPLE\]\s*', ''),
  description = '[DEMO SAMPLE CURRICULUM - FOR PLATFORM TESTING ONLY. Not an accredited, verified, or active AllahDeen Global offering.] ' || description,
  is_paid = case
    when lower(fee_information) like '%pkr%' or lower(fee_information) like '%fee%' then true
    else false
  end
where title in (
  'Industrial Electrical Safety & OSHA Compliance',
  'Commercial HVAC Diagnostics & Chiller Systems',
  'Certified 6G High-Pressure Pipe Welding',
  '[DEMO SAMPLE] Industrial Electrical Safety & OSHA Compliance',
  '[DEMO SAMPLE] Commercial HVAC Diagnostics & Chiller Systems',
  '[DEMO SAMPLE] Certified 6G High-Pressure Pipe Welding'
);

-- 3. Replace placeholder video URLs in seeded sample lessons with clear sample indicators
update course_lessons set
  content_url = 'https://example.com/sample-curriculum-stream'
where content_url like '%youtube.com/watch?v=dQw4w9WgXcQ%';

