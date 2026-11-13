export type AdminOverview = {
  pendingDocuments: number;
  pendingProfiles: number;
  pendingRoleRequests: number;
  approvedProfiles: number;
  approvedRoleGrants: number;
  totalAudits: number;
  recentAudits: AdminAuditLog[];
};

export type AdminDocument = {
  id: string;
  user_id: string;
  document_type: string;
  file_name: string;
  content_type: string;
  file_size: number | string;
  review_status: 'pending_review' | 'approved' | 'corrections_requested' | 'rejected';
  review_note: string | null;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  candidate_name: string;
  candidate_email: string;
  profile_review_status?: string | null;
  candidate_verified_at?: string | null;
};

export type AdminProfile = {
  user_id: string;
  profile_data: Record<string, unknown>;
  review_status: 'draft' | 'pending_review' | 'corrections_requested' | 'approved';
  review_note: string | null;
  verified_at: string | null;
  reviewer_id: string | null;
  created_at: string;
  updated_at: string;
  approved_required_docs: number;
  submitted_required_docs: number;
  total_documents: number;
};

export type CandidateFullDetail = {
  profile: AdminProfile;
  documents: AdminDocument[];
  history: {
    id: string;
    user_id: string;
    actor_id: string;
    action: string;
    previous_status: string | null;
    new_status: string;
    reason: string | null;
    created_at: string;
  }[];
  agentLink?: {
    link_id: string;
    agent_id: string;
    linked_at: string;
    notes: string | null;
    referral_code: string | null;
    agent_name: string;
  } | null;
};

export type AdminAgent = {
  agent_id: string;
  approved_at: string;
  referral_code: string | null;
  tier_name: string | null;
  tier_assigned_at: string | null;
  tier_notes: string | null;
  agent_name: string;
  agent_email: string;
  linked_candidates_count: number;
  applications_count: number;
};

export type RoleType = 'agent' | 'employer' | 'training_institution';
export type RoleStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'resubmission_required';

export type AdminRoleRequest = {
  id: string;
  applicant_id: string;
  role_type: RoleType;
  form_data: Record<string, string>;
  status: RoleStatus;
  submitted_at: string | null;
  reviewer_id: string | null;
  reviewed_at: string | null;
  review_reason: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminAuditLog = {
  id: string;
  target_user_id: string | null;
  entity_type: string;
  entity_id: string;
  action: string;
  previous_state: Record<string, unknown> | null;
  new_state: Record<string, unknown> | null;
  actor_id: string;
  created_at: string;
};
