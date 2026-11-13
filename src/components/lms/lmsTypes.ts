export type CatalogCourse = {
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
  institution_name: string;
  institution_city: string;
  institution_country: string;
  lessons_count: number;
  enrolled_count: number;
  is_sample?: boolean;
  is_paid?: boolean;
};

export type MyEnrollment = {
  enrollment_id: string;
  course_id: string;
  status: 'enrolled' | 'in_progress' | 'completed' | 'dropped';
  progress_percent: number;
  enrolled_at: string;
  certificate_issued_at: string | null;
  certificate_code: string | null;
  instructor_feedback: string | null;
  course_title: string;
  course_category: string;
  course_duration: string;
  instructor_name: string;
  course_schedule: string;
  delivery_mode: string;
  certificate_info: string;
  institution_name: string;
  total_lessons: number;
};

export type ClassroomLesson = {
  id: string;
  lesson_order: number;
  title: string;
  lesson_type: 'video' | 'pdf' | 'assignment' | 'quiz';
  content_url: string | null;
  duration_minutes: number | null;
  description: string | null;
};

export type ClassroomEnrollment = {
  id: string;
  course_id: string;
  learner_id: string;
  status: string;
  progress_percent: number;
  completed_lesson_ids?: string[];
  attendance_records?: Array<{ date: string; present: boolean }>;
  assignment_submissions?: Array<{ submitted_at: string; text: string }>;
  quiz_scores?: Array<{ quiz_title: string; score: number }>;
  instructor_feedback: string | null;
  certificate_issued_at: string | null;
  certificate_code: string | null;
  course_title: string;
  category: string;
  instructor_name: string;
  certificate_info: string;
  institution_name: string;
};

export type ClassroomData = {
  enrollment: ClassroomEnrollment;
  lessons: ClassroomLesson[];
};

