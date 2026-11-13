export type EmployerOrganization = {
  user_id: string;
  organization_name: string;
  employer_type: 'Company' | 'Individual' | 'Enterprise' | 'Government';
  representative_name: string;
  contact_email: string;
  contact_phone: string;
  country: string;
  city: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type EmployerMeData = {
  isApprovedEmployer: boolean;
  employerId: string;
  email: string;
  approvedAt: string | null;
  profile: EmployerOrganization;
};

export type EmployerOverviewMetrics = {
  total_jobs: number;
  published_jobs: number;
  pending_jobs: number;
  draft_jobs: number;
  total_applicants: number;
  shortlisted_applicants: number;
  interviewing_applicants: number;
  hired_applicants: number;
};

export type RecentApplicant = {
  application_id: string;
  job_id: string;
  candidate_id: string;
  status: string;
  created_at: string;
  job_title: string;
  candidate_name: string;
  candidate_occupation: string;
  candidate_city: string;
  candidate_country: string;
  candidate_verification_status: string;
};

export type EmployerOverviewData = {
  metrics: EmployerOverviewMetrics;
  recentApplicants: RecentApplicant[];
};

export type EmployerJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  work_type: string;
  compensation: string;
  experience_required: string;
  skills: string[];
  benefits: string[];
  description: string;
  category: string | null;
  industry: string | null;
  vacancies: number;
  candidate_requirements: string | null;
  employment_type: string | null;
  schedule: string | null;
  salary: string;
  screening_questions: string[] | Record<string, unknown>[];
  status: 'draft' | 'pending_approval' | 'published' | 'rejected' | 'closed';
  moderation_note: string | null;
  created_at: string;
  updated_at: string;
  applicants_count: number;
  new_applicants_count: number;
};

export type EmployerApplicantRecord = {
  application_id: string;
  job_id: string;
  candidate_id: string;
  status: 'submitted' | 'under_review' | 'shortlisted' | 'interview_scheduled' | 'offered' | 'hired' | 'accepted' | 'rejected' | 'withdrawn';
  employer_notes: string | null;
  employer_rating: number | null;
  agent_notes: string | null;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  job_title: string;
  job_location: string;
  candidate_name: string;
  candidate_occupation: string;
  experience_years: string;
  candidate_city: string;
  candidate_country: string;
  candidate_email: string;
  candidate_phone: string;
  candidate_verification_status: string;
  cv_document_id: string | null;
};

export type EmployerCandidateDossier = {
  application: {
    id: string;
    job_id: string;
    candidate_id: string;
    status: string;
    employer_notes: string | null;
    employer_rating: number | null;
    agent_notes: string | null;
    created_at: string;
    updated_at: string;
    reviewed_at: string | null;
    job_title: string;
    job_location: string;
  };
  profile: {
    review_status: string;
    verified_at: string | null;
    updated_at: string;
    profile_data: {
      personal?: Record<string, unknown>;
      contact?: Record<string, unknown>;
      professional?: Record<string, unknown>;
      skills?: Array<Record<string, unknown>>;
      work_experience?: Array<Record<string, unknown>>;
      education?: Array<Record<string, unknown>>;
      certifications?: Array<Record<string, unknown>>;
      languages?: Array<Record<string, unknown>>;
      job_preferences?: Record<string, unknown>;
    };
  };
  cvDocument: {
    id: string;
    file_name: string;
    content_type: string;
    file_size: number;
    review_status: string;
    updated_at: string;
  } | null;
};

