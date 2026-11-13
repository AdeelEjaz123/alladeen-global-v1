export type InstitutionOrganization = {
  user_id: string;
  institution_name: string;
  institution_type: string;
  registration_number: string | null;
  description: string | null;
  website: string | null;
  country: string;
  city: string;
  address: string | null;
  contact_email: string;
  contact_phone: string;
  contact_person: string;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
};

export type InstitutionMeData = {
  isApprovedInstitution: boolean;
  institutionId: string;
  email: string;
  approvedAt: string | null;
  profile: InstitutionOrganization;
};

export type InstitutionOverviewMetrics = {
  total_courses: number;
  published_courses: number;
  pending_courses: number;
  draft_courses: number;
  total_learners: number;
  active_learners: number;
  graduated_learners: number;
};

export type RecentEnrollment = {
  enrollment_id: string;
  course_id: string;
  learner_id: string;
  status: string;
  progress_percent: number;
  enrolled_at: string;
  course_title: string;
  learner_name: string;
  learner_email: string;
  learner_verification_status: string;
};

export type InstitutionOverviewData = {
  metrics: InstitutionOverviewMetrics;
  recentEnrollments: RecentEnrollment[];
};

export type CourseLesson = {
  id: string;
  course_id: string;
  lesson_order: number;
  title: string;
  lesson_type: 'video' | 'pdf' | 'assignment' | 'quiz';
  content_url: string | null;
  storage_key: string | null;
  duration_minutes: number | null;
  description: string | null;
  created_at: string;
};

export type InstitutionCourse = {
  id: string;
  institution_id: string;
  title: string;
  category: string;
  description: string;
  skill_outcomes: string[];
  duration: string;
  instructor_name: string;
  schedule: string;
  delivery_mode: 'Online' | 'Physical' | 'Hybrid';
  location: string | null;
  fee_information: string;
  eligibility: string | null;
  capacity: number;
  start_date: string | null;
  certificate_info: string;
  status: 'draft' | 'pending_approval' | 'published' | 'rejected' | 'closed';
  moderation_note: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  enrolled_count: number;
  lessons_count: number;
  lessons?: CourseLesson[];
};

export type EnrolledLearnerRecord = {
  enrollment_id: string;
  learner_id: string;
  status: 'enrolled' | 'in_progress' | 'completed' | 'dropped';
  progress_percent: number;
  attendance_records: Array<{ date: string; present: boolean }>;
  assignment_submissions: Array<{ submitted_at: string; text: string }>;
  quiz_scores: Array<{ quiz_title: string; score: number }>;
  instructor_feedback: string | null;
  certificate_issued_at: string | null;
  certificate_code: string | null;
  enrolled_at: string;
  updated_at: string;
  learner_name: string;
  learner_email: string;
  learner_phone: string;
};

