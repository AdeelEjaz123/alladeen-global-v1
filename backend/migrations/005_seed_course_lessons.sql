-- Seed initial LMS lesson curriculum for published accredited courses
do $$
declare
  v_course_1 uuid;
  v_course_2 uuid;
  v_course_3 uuid;
begin
  select id into v_course_1 from courses where title = 'Industrial Electrical Safety & OSHA Compliance' limit 1;
  select id into v_course_2 from courses where title = 'Commercial HVAC Diagnostics & Chiller Systems' limit 1;
  select id into v_course_3 from courses where title = 'Certified 6G High-Pressure Pipe Welding' limit 1;

  if v_course_1 is not null then
    insert into course_lessons (course_id, lesson_order, title, lesson_type, content_url, duration_minutes, description)
    values
      (v_course_1, 1, 'OSHA 1910 Electrical Safety Overview & Standards', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 45, 'Introduction to OSHA standards, arc flash risks, and regulatory compliance requirements for heavy industrial environments.'),
      (v_course_1, 2, 'Lockout / Tagout (LOTO) Compliance Field Manual', 'pdf', 'https://www.osha.gov/sites/default/files/publications/osha3120.pdf', 30, 'Comprehensive field documentation and step-by-step procedures for zero-energy state isolation on high voltage equipment.'),
      (v_course_1, 3, 'Electrical Hazard Assessment & Mitigation Lab', 'assignment', null, 60, 'Analyze a real-world manufacturing plant layout and write a mitigation plan covering breaker isolation, PPE ratings, and grounding procedures.'),
      (v_course_1, 4, 'Arc Flash Protection & National Electrical Code Assessment', 'quiz', null, 25, 'Evaluate your understanding of flash protection boundaries, PPE Categories 1-4, and maintenance safety protocols.')
    on conflict do nothing;
  end if;

  if v_course_2 is not null then
    insert into course_lessons (course_id, lesson_order, title, lesson_type, content_url, duration_minutes, description)
    values
      (v_course_2, 1, 'Commercial Refrigerant Cycle & Compressor Diagnostics', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 60, 'In-depth breakdown of variable speed scroll and screw compressors in modern commercial chiller installations.'),
      (v_course_2, 2, 'VRF Control System Electrical Schematic Manual', 'pdf', 'https://example.com/hvac-schematics.pdf', 45, 'Detailed wiring diagrams, thermistor resistance charts, and fault error codes for multi-zone VRF systems.'),
      (v_course_2, 3, 'Chiller Performance & Superheat Analysis Project', 'assignment', null, 90, 'Submit your calculations for evaporator superheat and condenser subcooling on an operating 50-ton rooftop unit.')
    on conflict do nothing;
  end if;

  if v_course_3 is not null then
    insert into course_lessons (course_id, lesson_order, title, lesson_type, content_url, duration_minutes, description)
    values
      (v_course_3, 1, '6G Pipe Orientation & TIG Root Pass Execution', 'video', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 50, 'Mastering the 45-degree fixed pipe position with ER70S-6 wire and complete keyhole penetration.'),
      (v_course_3, 2, 'ASME Section IX Welding Procedure Standards', 'pdf', 'https://example.com/asme-sec9-wps.pdf', 35, 'Official technical guidelines for essential and non-essential welding variables, radiographic inspection standards, and bend testing criteria.'),
      (v_course_3, 3, 'Pipe Joint Preparation & Non-Destructive Testing Report', 'assignment', null, 75, 'Document your bevel angles, root gap, root face alignment, and ultrasonic test verification results.')
    on conflict do nothing;
  end if;
end $$;

