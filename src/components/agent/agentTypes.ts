export type AgentProfile = {
  isApprovedAgent: boolean;
  agentId: string;
  email: string;
  referralCode: string;
  tier: string | null;
  tierDetails?: {
    tier_name: string;
    assigned_at: string;
    notes: string | null;
  } | null;
  approvedAt: string | null;
};

export type AgentOverviewMetrics = {
  total_linked_candidates: number;
  verified_candidates: number;
  total_applications_submitted: number;
  pending_applications: number;
  accepted_applications: number;
};

export type RecentApplication = {
  id: string;
  job_id: string;
  candidate_id: string;
  status: 'submitted' | 'under_review' | 'interview_scheduled' | 'accepted' | 'rejected' | 'withdrawn';
  created_at: string;
  job_title: string;
  job_company: string;
  job_location: string;
  candidate_name: string;
};

export type AgentOverviewData = {
  metrics: AgentOverviewMetrics;
  recentApplications: RecentApplication[];
};

export type LinkedCandidate = {
  link_id: string;
  candidate_id: string;
  linked_at: string;
  profile_status: 'draft' | 'pending_review' | 'corrections_requested' | 'approved';
  verified_at: string | null;
  profile_updated_at: string;
  full_name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  primary_occupation: string;
  experience_years: string;
  applications_count: number;
};

export type CandidateDocument = {
  id: string;
  document_type: string;
  file_name: string;
  content_type: string;
  file_size: number;
  review_status: string;
  updated_at: string;
};

export type CandidateApplication = {
  id: string;
  job_id: string;
  status: string;
  agent_notes: string | null;
  created_at: string;
  updated_at: string;
  job_title: string;
  job_company: string;
  job_location: string;
};

export type CandidateDossier = {
  candidateId: string;
  linkedAt: string;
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
  documents: CandidateDocument[];
  applications: CandidateApplication[];
};

export type JobListing = {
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
  created_at: string;
};

export type AgentApplicationRecord = {
  id: string;
  job_id: string;
  candidate_id: string;
  status: 'submitted' | 'under_review' | 'interview_scheduled' | 'accepted' | 'rejected' | 'withdrawn';
  agent_notes: string | null;
  created_at: string;
  updated_at: string;
  job_title: string;
  job_company: string;
  job_location: string;
  job_compensation: string;
  candidate_name: string;
  candidate_email: string;
  candidate_review_status: string;
  candidate_verified_at: string | null;
};

