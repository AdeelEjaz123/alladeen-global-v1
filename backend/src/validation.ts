import { z } from 'zod';
import { allowedDocumentTypes } from './storage.js';
import { ApiError } from './errors.js';

export const profileSections = [
  'personal',
  'passport',
  'contact',
  'professional',
  'skills',
  'work_experience',
  'education',
  'certifications',
  'languages',
  'job_preferences',
] as const;

export const roleTypes = ['agent', 'employer', 'training_institution'] as const;
export const roleStatuses = [
  'draft',
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'resubmission_required',
] as const;
export type RoleType = typeof roleTypes[number];
export type RoleStatus = typeof roleStatuses[number];

const fieldRecord = z.record(z.string().max(100), z.unknown()).refine(
  (record) => Object.keys(record).length <= 100,
  'This section has too many fields.',
);

export const profileSectionBody = z.object({
  section_data: z.union([fieldRecord, z.array(fieldRecord).max(100)]),
}).strict();

const requestString = z.string().trim().max(8000);
export const roleRequestBody = z.object({
  request_id: z.string().uuid().nullable().optional(),
  role_type: z.enum(roleTypes),
  form_data: z.record(z.string().max(100), requestString).refine(
    (record) => Object.keys(record).length <= 50,
    'This application has too many fields.',
  ),
  submit: z.boolean(),
}).strict();

export const documentTypeSchema = z.enum(allowedDocumentTypes);

export const adminRoleReviewBody = z.object({
  status: z.enum(['under_review', 'approved', 'rejected', 'resubmission_required']),
  reason: z.string().trim().max(4000).nullable().optional(),
}).strict();

export const adminProfileReviewBody = z.object({
  status: z.enum(['approved', 'corrections_requested']),
  reason: z.string().trim().max(4000).nullable().optional(),
}).strict();

export const adminDocumentReviewBody = z.object({
  status: z.enum(['approved', 'corrections_requested', 'rejected']),
  reason: z.string().trim().max(4000).nullable().optional(),
}).strict();

export const agentApplicationSubmitBody = z.object({
  candidate_id: z.string().uuid(),
  job_id: z.string().uuid(),
  agent_notes: z.string().trim().max(2000).nullable().optional(),
}).strict();

export const candidateAgentLinkBody = z.object({
  referral_code: z.string().trim().min(3).max(50),
}).strict();

export const adminAgentTierBody = z.object({
  tier_name: z.string().trim().min(1).max(100),
  notes: z.string().trim().max(2000).nullable().optional(),
}).strict();

export const adminAssignAgentBody = z.object({
  agent_id: z.string().uuid(),
  notes: z.string().trim().max(2000).nullable().optional(),
}).strict();

export const employerProfileBody = z.object({
  organization_name: z.string().trim().min(1).max(255),
  employer_type: z.enum(['Company', 'Individual', 'Enterprise', 'Government']).default('Company'),
  representative_name: z.string().trim().min(1).max(255),
  contact_email: z.string().trim().email().max(255),
  contact_phone: z.string().trim().min(1).max(100),
  country: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  website: z.string().trim().max(500).nullable().optional(),
  industry: z.string().trim().max(100).nullable().optional(),
  description: z.string().trim().max(4000).nullable().optional(),
}).strict();

export const employerJobBody = z.object({
  title: z.string().trim().min(2).max(255),
  category: z.string().trim().max(100).nullable().optional(),
  industry: z.string().trim().max(100).nullable().optional(),
  location: z.string().trim().min(2).max(255),
  vacancies: z.coerce.number().int().min(1).max(1000).default(1),
  candidate_requirements: z.string().trim().max(8000).nullable().optional(),
  employment_type: z.string().trim().max(100).default('Full-Time • Onsite'),
  schedule: z.string().trim().max(100).nullable().optional(),
  salary: z.string().trim().min(1).max(255),
  skills: z.array(z.string().trim().max(100)).max(50).default([]),
  benefits: z.array(z.string().trim().max(200)).max(50).default([]),
  description: z.string().trim().min(10).max(10000),
  screening_questions: z.array(z.union([z.string().trim().max(500), z.record(z.string(), z.unknown())])).max(20).default([]),
  status: z.enum(['draft', 'pending_approval', 'published']).default('published'),
}).strict();

export const employerApplicationReviewBody = z.object({
  status: z.enum(['under_review', 'shortlisted', 'interview_scheduled', 'offered', 'hired', 'rejected']),
  employer_notes: z.string().trim().max(4000).nullable().optional(),
  employer_rating: z.coerce.number().int().min(1).max(5).nullable().optional(),
}).strict();

export const institutionProfileBody = z.object({
  institution_name: z.string().trim().min(1).max(255),
  institution_type: z.string().trim().min(1).max(100).default('Vocational Institute'),
  registration_number: z.string().trim().max(100).nullable().optional(),
  description: z.string().trim().max(4000).nullable().optional(),
  website: z.string().trim().max(500).nullable().optional(),
  country: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  address: z.string().trim().max(500).nullable().optional(),
  contact_email: z.string().trim().email().max(255),
  contact_phone: z.string().trim().min(1).max(100),
  contact_person: z.string().trim().min(1).max(255),
  logo_url: z.string().trim().max(1000).nullable().optional(),
}).strict();

export const courseBody = z.object({
  title: z.string().trim().min(2).max(255),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(10000),
  skill_outcomes: z.array(z.string().trim().max(100)).max(50).default([]),
  duration: z.string().trim().min(1).max(100),
  instructor_name: z.string().trim().min(1).max(255),
  schedule: z.string().trim().min(1).max(255),
  delivery_mode: z.enum(['Online', 'Physical', 'Hybrid']).default('Hybrid'),
  location: z.string().trim().max(255).nullable().optional(),
  fee_information: z.string().trim().min(1).max(255).default('Tuition details provided upon registration'),
  eligibility: z.string().trim().max(1000).nullable().optional(),
  capacity: z.coerce.number().int().min(1).max(1000).default(30),
  start_date: z.string().trim().nullable().optional(),
  certificate_info: z.string().trim().min(1).max(500).default('Accredited Certificate upon completion'),
  status: z.enum(['draft', 'pending_approval', 'published']).default('published'),
}).strict();

export const courseLessonBody = z.object({
  lesson_order: z.coerce.number().int().min(1).default(1),
  title: z.string().trim().min(2).max(255),
  lesson_type: z.enum(['video', 'pdf', 'assignment', 'quiz']).default('video'),
  content_url: z.string().trim().max(1000).nullable().optional(),
  duration_minutes: z.coerce.number().int().min(1).max(1000).nullable().optional(),
  description: z.string().trim().max(4000).nullable().optional(),
}).strict();

export const enrollmentProgressBody = z.object({
  completed_lesson_id: z.string().uuid(),
}).strict();

export const assignmentSubmitBody = z.object({
  submission_text: z.string().trim().min(1).max(10000),
}).strict();

export function parsedBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(400, z.prettifyError(result.error));
  }
  return result.data;
}
