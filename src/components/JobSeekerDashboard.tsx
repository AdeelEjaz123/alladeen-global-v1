import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  FileUp,
  LoaderCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  calculateAge,
  countries,
  blankProfileData,
  getProfileCompletion,
  getRepeatedSection,
  getScalarSection,
  isSectionComplete,
  parseProfileData,
  profileDocumentTypes,
  profileSections,
  type DocumentType,
  type ProfileData,
  type ProfileDocument,
  type ProfileRow,
  type ProfileSectionKey,
  type ProfileSkill,
  type ProfileValues,
  type ProfessionalTitle,
  type SkillCategory,
} from './profileTypes';
import RoleApplications from './RoleApplications';

type FieldSpec = {
  key: string;
  label: string;
  type?: 'text' | 'date' | 'number' | 'tel' | 'email' | 'textarea' | 'select' | 'country' | 'title' | 'category' | 'skill' | 'countries';
  options?: string[];
  placeholder?: string;
  required?: boolean;
};

const scalarFields: Partial<Record<ProfileSectionKey, FieldSpec[]>> = {
  personal: [
    { key: 'full_name', label: 'Full name', required: true },
    { key: 'father_name', label: "Father's name", required: true },
    { key: 'date_of_birth', label: 'Date of birth', type: 'date', required: true },
    { key: 'age', label: 'Age (calculated)', type: 'number' },
    { key: 'gender', label: 'Gender', type: 'select', options: ['Woman', 'Man', 'Non-binary', 'Prefer not to say'], required: true },
    { key: 'nationality', label: 'Nationality', type: 'country', required: true },
    { key: 'marital_status', label: 'Marital status', type: 'select', options: ['Single', 'Married', 'Divorced', 'Widowed', 'Prefer not to say'], required: true },
    { key: 'national_id', label: 'CNIC / National ID number', required: true },
    { key: 'national_id_issue_date', label: 'CNIC / National ID issue date', type: 'date' },
  ],
  passport: [
    { key: 'passport_number', label: 'Passport number' },
    { key: 'passport_issue_date', label: 'Issue date', type: 'date' },
    { key: 'passport_expiry_date', label: 'Expiry date', type: 'date' },
  ],
  contact: [
    { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'primary_phone', label: 'Primary phone', type: 'tel', required: true },
    { key: 'secondary_phone', label: 'Secondary phone', type: 'tel' },
    { key: 'whatsapp', label: 'WhatsApp number', type: 'tel' },
    { key: 'current_country', label: 'Current country', type: 'country', required: true },
    { key: 'current_city', label: 'Current city', required: true },
    { key: 'current_address', label: 'Current address', type: 'textarea' },
    { key: 'current_province', label: 'Province / State' },
    { key: 'current_district', label: 'District' },
    { key: 'current_postal_code', label: 'Postal code' },
    { key: 'permanent_address', label: 'Permanent address', type: 'textarea' },
    { key: 'permanent_province', label: 'Permanent province / state' },
    { key: 'permanent_district', label: 'Permanent district' },
    { key: 'permanent_postal_code', label: 'Permanent postal code' },
  ],
  professional: [
    { key: 'professional_title_id', label: 'Professional title', type: 'title', required: true },
    { key: 'primary_occupation', label: 'Primary occupation', required: true },
    { key: 'additional_occupations', label: 'Additional occupations (comma separated)' },
    { key: 'industry', label: 'Industry', required: true },
    { key: 'summary', label: 'Professional summary', type: 'textarea' },
    { key: 'employment_status', label: 'Current employment status', type: 'select', options: ['Employed', 'Self-employed', 'Unemployed', 'Student', 'Other'] },
    { key: 'experience_duration_years', label: 'Years of experience', type: 'number' },
    { key: 'experience_duration_months', label: 'Additional months of experience', type: 'number' },
  ],
  job_preferences: [
    { key: 'desired_job_title', label: 'Desired job title' },
    { key: 'preferred_industries', label: 'Preferred industries (comma separated)' },
    { key: 'preferred_countries', label: 'Preferred countries', type: 'countries' },
    { key: 'any_country', label: 'I am open to any country' },
    { key: 'preferred_cities', label: 'Preferred cities (comma separated)' },
    { key: 'minimum_salary', label: 'Minimum acceptable salary', type: 'number' },
    { key: 'salary_currency', label: 'Salary currency', placeholder: 'For example, PKR or USD' },
    { key: 'employment_type', label: 'Employment type (comma separated)', placeholder: 'Full-time, contract, temporary' },
    { key: 'relocation_preference', label: 'Relocation preference', type: 'select', options: ['Open to relocation', 'Local only', 'Not willing to relocate', 'To be discussed'] },
    { key: 'local_overseas_preference', label: 'Local / overseas preference', type: 'select', options: ['Local', 'Overseas', 'Both'] },
    { key: 'availability', label: 'Availability', type: 'select', options: ['Immediately', 'Within 2 weeks', 'Within 1 month', 'Within 3 months', 'To be discussed'] },
    { key: 'joining_date', label: 'Preferred joining date', type: 'date' },
    { key: 'notice_period', label: 'Notice period' },
  ],
};

const repeatedFields: Partial<Record<ProfileSectionKey, FieldSpec[]>> = {
  skills: [
    { key: 'category_id', label: 'Skill category', type: 'category' },
    { key: 'skill_id', label: 'Skill', type: 'skill' },
    { key: 'proficiency', label: 'Proficiency', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] },
    { key: 'years_experience', label: 'Years of experience', type: 'number' },
    { key: 'primary', label: 'Primary skill' },
  ],
  work_experience: [
    { key: 'company', label: 'Company' },
    { key: 'job_title', label: 'Job title' },
    { key: 'industry', label: 'Industry' },
    { key: 'location', label: 'Location' },
    { key: 'start_date', label: 'Start date', type: 'date' },
    { key: 'end_date', label: 'End date', type: 'date' },
    { key: 'is_current', label: 'I currently work here' },
    { key: 'responsibilities', label: 'Responsibilities', type: 'textarea' },
    { key: 'skills_used', label: 'Skills used (comma separated)' },
  ],
  education: [
    { key: 'institution', label: 'Institution' },
    { key: 'qualification', label: 'Qualification' },
    { key: 'field', label: 'Field of study' },
    { key: 'education_level', label: 'Education level', type: 'select', options: ['Primary', 'Secondary', 'Trade / Vocational', 'Certificate', 'Diploma', "Bachelor's", "Master's", 'Doctorate', 'Other'] },
    { key: 'location', label: 'Location' },
    { key: 'start_date', label: 'Start date', type: 'date' },
    { key: 'end_date', label: 'End date', type: 'date' },
    { key: 'currently_studying', label: 'I am currently studying here' },
    { key: 'grade', label: 'Grade / result' },
  ],
  certifications: [
    { key: 'name', label: 'Certification or licence name' },
    { key: 'issuer', label: 'Issuing organization' },
    { key: 'number', label: 'Certificate / licence number' },
    { key: 'issue_date', label: 'Issue date', type: 'date' },
    { key: 'expiry_date', label: 'Expiry date', type: 'date' },
  ],
  languages: [
    { key: 'language', label: 'Language' },
    { key: 'proficiency', label: 'Overall proficiency', type: 'select', options: ['Basic', 'Conversational', 'Fluent', 'Native / Bilingual'] },
  ],
};

type ProfileEditorStep = {
  title: string;
  description: string;
  section?: ProfileSectionKey;
  documents?: DocumentType[];
};

const profileEditorSteps: ProfileEditorStep[] = [
  { title: 'Personal details', description: 'Start with your basic personal information.', section: 'personal' },
  { title: 'Contact & location', description: 'Add contact details and where you are based.', section: 'contact' },
  { title: 'Professional profile', description: 'Describe your occupation and professional background.', section: 'professional' },
  { title: 'Skills', description: 'Add your skills and indicate your proficiency.', section: 'skills' },
  { title: 'Work experience', description: 'Add your employment history when available.', section: 'work_experience' },
  { title: 'Education', description: 'Add education or trade qualifications when available.', section: 'education' },
  { title: 'Certifications', description: 'Add certifications and licences when available.', section: 'certifications' },
  { title: 'Languages', description: 'Add languages and your level of proficiency.', section: 'languages' },
  { title: 'Job preferences', description: 'Share the roles and locations you prefer.', section: 'job_preferences' },
  { title: 'Passport details', description: 'Passport details are optional and can be added later.', section: 'passport' },
  {
    title: 'Identity documents',
    description: 'Upload up to four identity files. A passport upload is optional.',
    documents: ['profile_photo', 'national_id_front', 'national_id_back', 'passport'],
  },
  {
    title: 'CV & verification documents',
    description: 'Upload your CV and the three documents used for profile verification.',
    documents: ['cv', 'police_certificate', 'family_registration_certificate', 'medical_certificate'],
  },
  {
    title: 'Qualifications & licences',
    description: 'These four supporting documents are optional.',
    documents: ['education_certificate', 'experience_certificate', 'professional_certificate', 'driving_licence'],
  },
];

const sectionInputClassName =
  'mt-1.5 w-full rounded-xl border border-[#DCE5DA] bg-white px-3.5 py-3 text-sm text-[#17211B] focus:border-[#108A00] focus:outline-none focus:ring-2 focus:ring-[#108A00]/20';
const actionClassName =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#108A00] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B6B00] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]';
const quietButtonClassName =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[#DCE5DA] bg-white px-4 py-2.5 text-sm font-medium text-[#17211B] transition-colors hover:bg-[#EFF8EC] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]';
const requiredDocumentTypes = new Set<DocumentType>([
  'profile_photo',
  'cv',
  'national_id_front',
  'national_id_back',
  'police_certificate',
  'family_registration_certificate',
  'medical_certificate',
]);
const acceptedDocumentTypes =
  'image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function messageFromError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return 'The request could not be completed. Please try again.';
}

function emptyListEntry(section: ProfileSectionKey): ProfileValues {
  if (section === 'skills') {
    return { proficiency: 'Beginner', years_experience: '', primary: 'false' };
  }
  if (section === 'work_experience') return { is_current: 'false' };
  if (section === 'education') return { currently_studying: 'false' };
  return {};
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function reviewStatusLabel(status: ProfileDocument['review_status']) {
  if (status === 'approved') return 'Approved';
  if (status === 'corrections_requested') return 'Corrections requested';
  if (status === 'rejected') return 'Rejected — upload a replacement';
  return 'Pending review';
}

function reviewStatusClass(status: ProfileDocument['review_status']) {
  if (status === 'approved') return 'bg-[#EFF8EC] text-[#24551C]';
  if (status === 'corrections_requested' || status === 'rejected') return 'bg-amber-50 text-amber-800';
  return 'bg-slate-100 text-slate-700';
}

export default function JobSeekerDashboard({ user }: { user: User }) {
  const prefersReducedMotion = useReducedMotion();
  const [profileData, setProfileData] = useState<ProfileData>(() => structuredClone(blankProfileData));
  const [savedProfileData, setSavedProfileData] = useState<ProfileData>(() => structuredClone(blankProfileData));
  const [profileExists, setProfileExists] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<ProfileRow['review_status']>('draft');
  const [reviewNote, setReviewNote] = useState<string | null>(null);
  const [verifiedAt, setVerifiedAt] = useState<string | null>(null);
  const [documents, setDocuments] = useState<ProfileDocument[]>([]);
  const [titles, setTitles] = useState<ProfessionalTitle[]>([]);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [skills, setSkills] = useState<ProfileSkill[]>([]);
  const [editorStepIndex, setEditorStepIndex] = useState(0);
  const [isChangingEditorStep, setIsChangingEditorStep] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isReviewingProfile, setIsReviewingProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState<DocumentType | null>(null);
  const [deletingDocumentId, setDeletingDocumentId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const accountEmail = user.email ?? '';

  const loadDashboard = useCallback(async () => {
    try {
      const [profileResult, documentsResult, titlesResult, categoriesResult, skillsResult] = await Promise.all([
        supabase
          .from('job_seeker_profiles')
          .select('profile_data, review_status, review_note, verified_at')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('job_seeker_documents')
          .select('id, document_type, storage_path, file_name, content_type, file_size, review_status, review_note, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase.from('professional_titles').select('id, name').eq('is_active', true).order('name'),
        supabase.from('skill_categories').select('id, name').eq('is_active', true).order('name'),
        supabase.from('profile_skills').select('id, category_id, name').eq('is_active', true).order('name'),
      ]);

      const queryError = profileResult.error
        ?? documentsResult.error
        ?? titlesResult.error
        ?? categoriesResult.error
        ?? skillsResult.error;
      if (queryError) throw queryError;

      const row = profileResult.data as ProfileRow | null;
      setProfileExists(Boolean(row));
      const loadedProfileData = parseProfileData(row?.profile_data);
      setProfileData(loadedProfileData);
      setSavedProfileData(loadedProfileData);
      setReviewStatus(row?.review_status ?? 'draft');
      setReviewNote(row?.review_note ?? null);
      setVerifiedAt(row?.verified_at ?? null);
      setDocuments((documentsResult.data ?? []) as ProfileDocument[]);
      setTitles((titlesResult.data ?? []) as ProfessionalTitle[]);
      setCategories((categoriesResult.data ?? []) as SkillCategory[]);
      setSkills((skillsResult.data ?? []) as ProfileSkill[]);
    } catch (error) {
      const message = messageFromError(error);
      if (message.includes('job_seeker_profiles') || message.includes('job_seeker_documents')) {
        setErrorMessage(`The profile database is not set up yet. Apply the documented Supabase migration, then reload. ${message}`);
      } else {
        setErrorMessage(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => active ? loadDashboard() : undefined);
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const completion = useMemo(
    () => getProfileCompletion(profileData, documents, accountEmail),
    [accountEmail, documents, profileData],
  );

  const updateScalarValue = (section: ProfileSectionKey, key: string, value: string) => {
    setProfileData((current) => ({
      ...current,
      [section]: { ...getScalarSection(current, section), [key]: value },
    }));
    setSuccessMessage(null);
  };

  const updateRepeatedValue = (
    section: ProfileSectionKey,
    index: number,
    key: string,
    value: string,
  ) => {
    const currentEntries = getRepeatedSection(profileData, section);
    const nextEntries = currentEntries.map((entry, entryIndex) =>
      entryIndex === index ? { ...entry, [key]: value } : entry,
    );
    setProfileData((current) => ({ ...current, [section]: nextEntries }));
    setSuccessMessage(null);
  };

  const addRepeatedEntry = (section: ProfileSectionKey) => {
    setProfileData((current) => ({
      ...current,
      [section]: [...getRepeatedSection(current, section), emptyListEntry(section)],
    }));
  };

  const removeRepeatedEntry = (section: ProfileSectionKey, index: number) => {
    setProfileData((current) => ({
      ...current,
      [section]: getRepeatedSection(current, section).filter((_, entryIndex) => entryIndex !== index),
    }));
  };

  const saveSection = async (section: ProfileSectionKey): Promise<boolean> => {
    if (section === 'personal') {
      const dateOfBirth = getScalarSection(profileData, section).date_of_birth ?? '';
      if (dateOfBirth) {
        const age = calculateAge(dateOfBirth);
        if (age === null || age < 18 || age > 50) {
          setErrorMessage('Job Seeker age must be between 18 and 50. Check the date of birth and try again.');
          return false;
        }
      }
    }

    let sectionData: ProfileValues | ProfileValues[];
    if (section === 'contact') {
      sectionData = { ...getScalarSection(profileData, section), email: accountEmail };
    } else if (['skills', 'work_experience', 'education', 'certifications', 'languages'].includes(section)) {
      sectionData = getRepeatedSection(profileData, section);
    } else {
      sectionData = getScalarSection(profileData, section);
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const { error } = await supabase.rpc('save_job_seeker_profile_section', {
        section_name: section,
        section_data: sectionData,
      });
      if (error) throw error;
      setProfileExists(true);
      setProfileData((current) => ({ ...current, [section]: sectionData }));
      setSavedProfileData((current) => ({ ...current, [section]: sectionData }));
      const sectionWasEdited = JSON.stringify(sectionData) !== JSON.stringify(profileData[section]);
      if (sectionWasEdited && reviewStatus !== 'draft') {
        setReviewStatus('draft');
        setReviewNote(null);
        setVerifiedAt(null);
      }
      setSuccessMessage('Section saved. You can continue later and resume where you left off.');
      return true;
    } catch (error) {
      setErrorMessage(`Could not save this section. ${messageFromError(error)}`);
      return false;
    } finally {
    }
  };

  const uploadDocument = async (
    documentType: DocumentType,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Files must be 15 MB or smaller.');
      return;
    }
    const isPhoto = documentType === 'profile_photo';
    const validType = isPhoto
      ? ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      : acceptedDocumentTypes.split(',').includes(file.type);
    if (!validType) {
      setErrorMessage(isPhoto
        ? 'Profile photos must be JPG, PNG, or WebP images.'
        : 'Upload a JPG, PNG, WebP, PDF, DOC, or DOCX file.');
      return;
    }

    setUploadingType(documentType);
    setErrorMessage(null);
    setSuccessMessage(null);
    const documentId = crypto.randomUUID();
    const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'file';
    const storagePath = `${user.id}/${documentId}.${extension}`;
    try {
      const { error: storageError } = await supabase.storage
        .from('job-seeker-documents')
        .upload(storagePath, file, { contentType: file.type, upsert: false });
      if (storageError) throw storageError;

      const { data, error: metadataError } = await supabase
        .from('job_seeker_documents')
        .insert({
          id: documentId,
          user_id: user.id,
          document_type: documentType,
          storage_path: storagePath,
          file_name: file.name,
          content_type: file.type,
          file_size: file.size,
        })
        .select('id, document_type, storage_path, file_name, content_type, file_size, review_status, review_note, created_at')
        .single();
      if (metadataError) {
        const { error: cleanupError } = await supabase.storage
          .from('job-seeker-documents')
          .remove([storagePath]);
        if (cleanupError) {
          throw new Error(`The document record could not be saved, and its private file cleanup failed. Contact support. ${metadataError.message}`);
        }
        throw metadataError;
      }

      setDocuments((current) => [data as ProfileDocument, ...current]);
      if (requiredDocumentTypes.has(documentType)) {
        setReviewStatus('draft');
        setReviewNote(null);
        setVerifiedAt(null);
      }
      setSuccessMessage('Document uploaded securely. Its review status is now pending.');
    } catch (error) {
      setErrorMessage(`Could not upload this document. ${messageFromError(error)}`);
    } finally {
      setUploadingType(null);
    }
  };

  const deleteDocument = async (document: ProfileDocument) => {
    if (!window.confirm(`Delete “${document.file_name}”? This cannot be undone.`)) return;
    setDeletingDocumentId(document.id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const { error: recordError } = await supabase
        .from('job_seeker_documents')
        .delete()
        .eq('id', document.id)
        .eq('user_id', user.id);
      if (recordError) throw recordError;
      setDocuments((current) => current.filter((item) => item.id !== document.id));
      if (requiredDocumentTypes.has(document.document_type)) {
        setReviewStatus('draft');
        setReviewNote(null);
        setVerifiedAt(null);
      }

      const { error: storageError } = await supabase.storage
        .from('job-seeker-documents')
        .remove([document.storage_path]);
      if (storageError) {
        throw new Error(`The document entry was removed, but private-file cleanup failed. Contact support. ${storageError.message}`);
      }
      setSuccessMessage('Document deleted.');
    } catch (error) {
      setErrorMessage(`Could not completely delete this document. ${messageFromError(error)}`);
    } finally {
      setDeletingDocumentId(null);
    }
  };

  const downloadDocument = async (document: ProfileDocument) => {
    setErrorMessage(null);
    try {
      const { data, error } = await supabase.storage
        .from('job-seeker-documents')
        .download(document.storage_path);
      if (error) throw error;
      const objectUrl = URL.createObjectURL(data);
      const link = window.document.createElement('a');
      link.href = objectUrl;
      link.download = document.file_name;
      window.document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error) {
      setErrorMessage(`Could not download this file. ${messageFromError(error)}`);
    }
  };

  const submitForReview = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const { error } = await supabase.rpc('submit_job_seeker_profile');
      if (error) throw error;
      setReviewStatus('pending_review');
      setReviewNote(null);
      setSuccessMessage('Your profile and documents were submitted for Admin review.');
    } catch (error) {
      setErrorMessage(`Could not submit the profile for review. ${messageFromError(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const signOut = async () => {
    setIsSigningOut(true);
    setErrorMessage(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      setErrorMessage(`Could not log out. ${messageFromError(error)}`);
    } finally {
      setIsSigningOut(false);
    }
  };

  const openNextIncompleteSection = () => {
    const nextSection = profileSections.find((section) =>
      section.requiredForCompletion && !isSectionComplete(section.key, profileData, accountEmail),
    );
    if (nextSection) {
      setEditorStepIndex(profileEditorSteps.findIndex((step) => step.section === nextSection.key));
    } else {
      const missingRequiredDocument = profileEditorSteps.findIndex((step) =>
        step.documents?.some((type) => profileDocumentTypes.find((document) => document.type === type)?.required)
        && step.documents?.some((type) => {
          if (!profileDocumentTypes.find((document) => document.type === type)?.required) return false;
          const latest = documents
            .filter((document) => document.document_type === type)
            .sort((left, right) => right.created_at.localeCompare(left.created_at))[0];
          return !latest || latest.review_status === 'rejected';
        }),
      );
      setEditorStepIndex(missingRequiredDocument >= 0 ? missingRequiredDocument : profileEditorSteps.length - 1);
    }
    setIsEditingProfile(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const changeEditorStep = async (nextStepIndex: number) => {
    if (nextStepIndex < 0 || nextStepIndex >= profileEditorSteps.length || isChangingEditorStep) return;
    const currentStep = profileEditorSteps[editorStepIndex];
    setIsChangingEditorStep(true);
    try {
      if (currentStep.section && !(await saveSection(currentStep.section))) return;
      setEditorStepIndex(nextStepIndex);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsChangingEditorStep(false);
    }
  };

  const closeProfileEditor = () => {
    if (JSON.stringify(profileData) !== JSON.stringify(savedProfileData)) {
      const discardChanges = window.confirm('You have unsaved profile changes. Discard them and return to your profile overview?');
      if (!discardChanges) return;
      setProfileData(savedProfileData);
    }
    setIsEditingProfile(false);
  };

  const profileStatusText = reviewStatus === 'approved'
    ? 'Profile approved'
    : reviewStatus === 'pending_review'
      ? 'Pending Admin review'
      : reviewStatus === 'corrections_requested'
        ? 'Corrections requested'
        : 'Profile in progress';
  const reviewStatusTone = reviewStatus === 'approved'
    ? 'text-[#24551C] bg-[#EFF8EC]'
    : reviewStatus === 'corrections_requested'
      ? 'text-amber-900 bg-amber-50'
      : reviewStatus === 'pending_review'
        ? 'text-blue-900 bg-blue-50'
        : 'text-[#526057] bg-[#F7F9F7]';
  const currentEditorStep = profileEditorSteps[editorStepIndex];
  const isDocumentStep = currentEditorStep.documents !== undefined;
  const isLastEditorStep = editorStepIndex === profileEditorSteps.length - 1;

  return (
    <motion.main
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: 'easeOut' }}
      className="min-h-screen flex-1 bg-[#F7F9F7] pb-16 pt-28 sm:pt-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">Job Seeker dashboard</p>
            <h1 className="text-3xl font-semibold tracking-tight text-[#17211B] sm:text-4xl">
              {isEditingProfile
                ? 'Edit your profile'
                : getScalarSection(profileData, 'personal').full_name
                  ? `Welcome, ${getScalarSection(profileData, 'personal').full_name}`
                  : 'Welcome to your dashboard'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#526057]">
              {isEditingProfile
                ? 'Update your profile in guided sections. Save progress as you go and return to this overview at any time.'
                : 'Your Job Seeker profile and opportunities at a glance. You can save profile progress and return whenever you are ready.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isEditingProfile && (
              <span className="inline-flex items-center rounded-full bg-[#F7F9F7] px-3 py-2 text-sm font-semibold text-[#526057]">
                Job Seeker
              </span>
            )}
            {verifiedAt ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF8EC] px-3 py-2 text-sm font-semibold text-[#24551C]">
                <BadgeCheck size={18} aria-hidden="true" /> Verified
              </span>
            ) : (
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium ${reviewStatusTone}`}>
                {reviewStatus === 'pending_review' ? <Clock3 size={16} aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />}
                {profileStatusText}
              </span>
            )}
            <button type="button" onClick={() => void signOut()} disabled={isSigningOut} className={quietButtonClassName}>
              {isSigningOut
                ? <><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Logging out…</>
                : 'Log Out'}
            </button>
            {isEditingProfile ? (
              <button type="button" onClick={closeProfileEditor} className={quietButtonClassName}>
                Back to profile
              </button>
            ) : (
              <button type="button" onClick={() => setIsEditingProfile(true)} className={actionClassName}>
                Edit profile
              </button>
            )}
          </div>
        </div>

        {errorMessage && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <p role="status" className="mb-5 flex items-start gap-2 rounded-2xl border border-[#BBDDB3] bg-[#EFF8EC] px-4 py-3 text-sm text-[#24551C]">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            {successMessage}
          </p>
        )}
        {isEditingProfile && reviewNote && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-semibold">Admin requested corrections</p>
            <p className="mt-1 leading-6">{reviewNote}</p>
          </div>
        )}
        {isEditingProfile && reviewStatus === 'pending_review' && (
          <p role="status" className="mb-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950">
            Your profile is with Admin for review. You can continue using your dashboard; the Verified badge appears only after Admin approval.
          </p>
        )}

        {isEditingProfile ? (
        <>
        <div className="mb-7 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.6fr)]">
          <section aria-labelledby="profile-completion-title" className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="profile-completion-title" className="text-lg font-semibold text-[#17211B]">Profile completion</h2>
                <p className="mt-1 text-sm text-[#526057]">
                  Required sections and profile documents: {completion.completeSections}/{completion.totalSections} sections · {completion.completeDocuments}/{completion.totalDocuments} documents
                </p>
              </div>
              <span className="text-3xl font-semibold text-[#108A00]" aria-label={`${completion.percentage}% complete`}>
                {completion.percentage}%
              </span>
            </div>
            <div
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#E8EEE6]"
              role="progressbar"
              aria-label="Profile completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion.percentage}
            >
              <div
                className="h-full rounded-full bg-[#108A00] transition-all"
                style={{ width: `${completion.percentage}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-[#526057]">
              Passport, work history, education, certifications, languages, and preferences can be completed later. Education and passport are not required for initial profile completion.
            </p>
            <button type="button" onClick={openNextIncompleteSection} className={`${actionClassName} mt-5`}>
              {completion.percentage === 100 ? 'Continue profile' : profileExists ? 'Continue profile' : 'Complete your profile'}
            </button>
          </section>

          <section aria-labelledby="review-status-title" className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-7">
            <h2 id="review-status-title" className="text-lg font-semibold text-[#17211B]">Review status</h2>
            <p className="mt-2 text-sm leading-6 text-[#526057]">
              {verifiedAt
                ? `Admin approved this profile on ${new Date(verifiedAt).toLocaleDateString()}.`
                : reviewStatus === 'pending_review'
                  ? 'Your submitted documents are pending Admin review.'
                  : reviewStatus === 'corrections_requested'
                    ? 'Review the correction notes, update the requested items, then submit again.'
                    : 'You can use your dashboard before completing Admin verification.'}
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm font-medium text-[#526057]">
              <span className={`h-2.5 w-2.5 rounded-full ${verifiedAt ? 'bg-[#108A00]' : reviewStatus === 'pending_review' ? 'bg-blue-500' : 'bg-amber-400'}`} aria-hidden="true" />
              {verifiedAt ? 'Verified by Admin' : profileStatusText}
            </div>
          </section>
        </div>

        {isLoading ? (
          <div className="flex min-h-56 items-center justify-center gap-3 rounded-3xl border border-[#DCE5DA] bg-white text-sm text-[#526057]" role="status">
            <LoaderCircle size={20} className="animate-spin text-[#108A00]" aria-hidden="true" />
            Loading your profile…
          </div>
        ) : (
          <div className="mx-auto max-w-4xl">
            <section aria-label="Profile editor progress" className="mb-5 rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#108A00]">Guided profile</p>
                  <h2 className="mt-1 text-xl font-semibold text-[#17211B]">{currentEditorStep.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-[#526057]">{currentEditorStep.description}</p>
                </div>
                <span className="text-sm font-semibold text-[#526057]">
                  Step {editorStepIndex + 1} of {profileEditorSteps.length}
                </span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E8EEE6]" role="progressbar" aria-label="Profile editor steps" aria-valuemin={1} aria-valuemax={profileEditorSteps.length} aria-valuenow={editorStepIndex + 1}>
                <div className="h-full rounded-full bg-[#108A00] transition-all" style={{ width: `${((editorStepIndex + 1) / profileEditorSteps.length) * 100}%` }} />
              </div>
              <ol className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Profile steps">
                {profileEditorSteps.map((step, index) => (
                  <li key={step.title} className="shrink-0">
                    <span
                      aria-current={index === editorStepIndex ? 'step' : undefined}
                      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-semibold ${
                        index === editorStepIndex
                          ? 'bg-[#108A00] text-white'
                          : index < editorStepIndex
                            ? 'bg-[#EFF8EC] text-[#24551C]'
                            : 'bg-[#F1F4F0] text-[#718074]'
                      }`}
                      title={step.title}
                    >
                      {index < editorStepIndex ? <CheckCircle2 size={15} aria-hidden="true" /> : index + 1}
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {isLoading ? (
              <div className="flex min-h-56 items-center justify-center gap-3 rounded-3xl border border-[#DCE5DA] bg-white text-sm text-[#526057]" role="status">
                <LoaderCircle size={20} className="animate-spin text-[#108A00]" aria-hidden="true" />
                Loading your profile…
              </div>
            ) : !isDocumentStep && currentEditorStep.section ? (
              (() => {
                const section = profileSections.find((item) => item.key === currentEditorStep.section);
                if (!section) return null;
                return (
                  <section id={`profile-section-${section.key}`} aria-labelledby="profile-step-section-title" className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-start gap-3">
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${isSectionComplete(section.key, profileData, accountEmail) ? 'bg-[#EFF8EC] text-[#108A00]' : 'bg-[#F1F4F0] text-[#718074]'}`}>
                        {isSectionComplete(section.key, profileData, accountEmail)
                          ? <CheckCircle2 size={18} aria-hidden="true" />
                          : <span className="text-sm font-semibold">{editorStepIndex + 1}</span>}
                      </span>
                      <div>
                        <h3 id="profile-step-section-title" className="text-lg font-semibold text-[#17211B]">
                          {section.title}
                          {section.requiredForCompletion && <span className="ml-2 text-xs font-medium text-[#108A00]">Required</span>}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-[#526057]">{section.description}</p>
                      </div>
                    </div>
                    {section.repeated ? (
                      <RepeatedSectionForm
                        section={section.key}
                        entries={getRepeatedSection(profileData, section.key)}
                        categories={categories}
                        skills={skills}
                        onChange={updateRepeatedValue}
                        onAdd={addRepeatedEntry}
                        onRemove={removeRepeatedEntry}
                      />
                    ) : (
                      <ScalarSectionForm
                        section={section.key}
                        values={getScalarSection(profileData, section.key)}
                        email={accountEmail}
                        titles={titles}
                        onChange={updateScalarValue}
                      />
                    )}
                    <p className="mt-5 border-t border-[#E8EEE6] pt-4 text-xs leading-5 text-[#526057]">
                      Your progress is saved when you continue. You can also save this section and come back later.
                    </p>
                  </section>
                );
              })()
            ) : (
            <section id="profile-documents" aria-labelledby="profile-documents-title" className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5">
                <h3 id="profile-documents-title" className="text-xl font-semibold text-[#17211B]">{currentEditorStep.title}</h3>
                <p className="mt-1 text-sm leading-6 text-[#526057]">
                  Upload files for this step, or skip optional items and continue. Files are stored privately and accessible only to you and authorized Admin reviewers.
                </p>
                <p className="mt-2 text-xs text-[#718074]">
                  {currentEditorStep.documents?.length ?? 0} document slots in this step · uploads are saved as soon as they finish.
                </p>
              </div>

              <div className="space-y-4">
                {profileDocumentTypes.filter((item) => currentEditorStep.documents?.includes(item.type)).map((documentType) => {
                  const matches = documents.filter((document) => document.document_type === documentType.type);
                  const hasRequiredCopy = Boolean(matches[0] && matches[0].review_status !== 'rejected');
                  const inputId = `document-upload-${documentType.type}`;
                  return (
                    <div key={documentType.type} className="rounded-2xl border border-[#E5EBE3] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#17211B]">
                            {documentType.label}
                            {documentType.required && <span className="ml-1 text-[#108A00]" aria-label="required">*</span>}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-[#526057]">{documentType.description}</p>
                        </div>
                        {documentType.required && (
                          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${hasRequiredCopy ? 'bg-[#EFF8EC] text-[#24551C]' : 'bg-amber-50 text-amber-800'}`}>
                            {hasRequiredCopy ? 'Uploaded' : 'Required'}
                          </span>
                        )}
                      </div>

                      {matches.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {matches.map((document) => (
                            <li key={document.id} className="rounded-xl bg-[#F7F9F7] p-3">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="break-all text-xs font-medium text-[#17211B]">{document.file_name}</p>
                                  <p className="mt-1 text-[11px] text-[#526057]">
                                    {formatBytes(document.file_size)} · {new Date(document.created_at).toLocaleDateString()}
                                  </p>
                                  <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${reviewStatusClass(document.review_status)}`}>
                                    {reviewStatusLabel(document.review_status)}
                                  </span>
                                  {document.review_note && (
                                    <p className="mt-2 text-xs leading-5 text-amber-900">{document.review_note}</p>
                                  )}
                                </div>
                                <div className="flex shrink-0 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => void downloadDocument(document)}
                                    className="rounded-lg p-2 text-[#526057] hover:bg-white hover:text-[#108A00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00]"
                                    aria-label={`Download ${document.file_name}`}
                                  >
                                    <Download size={16} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingDocumentId === document.id}
                                    onClick={() => void deleteDocument(document)}
                                    className="rounded-lg p-2 text-[#526057] hover:bg-white hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00] disabled:opacity-50"
                                    aria-label={`Delete ${document.file_name}`}
                                  >
                                    {deletingDocumentId === document.id
                                      ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                                      : <Trash2 size={16} aria-hidden="true" />}
                                  </button>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}

                      <label
                        htmlFor={inputId}
                        className={`${quietButtonClassName} mt-3 cursor-pointer`}
                      >
                        {uploadingType === documentType.type
                          ? <><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Uploading…</>
                          : <><FileUp size={16} aria-hidden="true" /> {matches.length ? 'Upload replacement' : 'Upload file'}</>}
                      </label>
                      <input
                        id={inputId}
                        type="file"
                        accept={documentType.type === 'profile_photo' ? 'image/jpeg,image/png,image/webp' : acceptedDocumentTypes}
                        className="sr-only"
                        disabled={uploadingType !== null}
                        onChange={(event) => void uploadDocument(documentType.type, event)}
                        aria-describedby={`${inputId}-hint`}
                      />
                      <p id={`${inputId}-hint`} className="mt-2 text-[11px] leading-5 text-[#718074]">
                        Maximum 15 MB. {documentType.type === 'profile_photo' ? 'JPG, PNG, or WebP.' : 'JPG, PNG, WebP, PDF, DOC, or DOCX.'}
                      </p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-5 rounded-2xl bg-[#F7F9F7] p-4 text-sm leading-6 text-[#526057]">
                Job-specific documents are defined by individual job postings and are not part of this profile checklist.
              </p>
            </section>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={editorStepIndex === 0 || isChangingEditorStep || uploadingType !== null}
                onClick={() => void changeEditorStep(editorStepIndex - 1)}
                className={quietButtonClassName}
              >
                <ArrowLeft size={16} aria-hidden="true" /> Back
              </button>
              {isLastEditorStep ? (
                <button
                  type="button"
                  disabled={
                    completion.percentage < 100
                    || reviewStatus === 'pending_review'
                    || reviewStatus === 'approved'
                    || verifiedAt !== null
                    || isSubmitting
                    || uploadingType !== null
                  }
                  onClick={() => setIsReviewingProfile(true)}
                  className={actionClassName}
                >
                  {isSubmitting
                    ? <><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Submitting…</>
                    : reviewStatus === 'approved' || verifiedAt
                      ? 'Profile approved'
                      : 'Review profile'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isChangingEditorStep || uploadingType !== null}
                  onClick={() => void changeEditorStep(editorStepIndex + 1)}
                  className={actionClassName}
                >
                  {isChangingEditorStep
                    ? <><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Saving step…</>
                    : <>{isDocumentStep ? 'Continue' : 'Save & continue'} <ChevronDown size={16} className="-rotate-90" aria-hidden="true" /></>}
                </button>
              )}
            </div>
            {isLastEditorStep && completion.percentage < 100 && (
              <p className="mt-3 text-right text-xs text-[#718074]">
                Complete all required profile sections and documents before final review.
              </p>
            )}
          </div>
        )}

        <p className="mt-7 flex items-start gap-2 text-xs leading-5 text-[#718074]">
          <ArrowLeft size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          Your exact address and identity documents are private. Only Admin can approve a profile and grant the Verified badge.
        </p>
        {isReviewingProfile && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#17211B]/55 p-4" role="presentation">
            <section role="dialog" aria-modal="true" aria-labelledby="profile-review-title" className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-xl sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">Final review</p>
              <h2 id="profile-review-title" className="mt-2 text-2xl font-semibold text-[#17211B]">Review your profile submission</h2>
              <p className="mt-2 text-sm leading-6 text-[#526057]">
                Review the information and document statuses below. Identity numbers and exact addresses remain private and are not displayed here.
              </p>
              <dl className="mt-5 grid gap-4 rounded-2xl bg-[#F7F9F7] p-4 sm:grid-cols-2">
                <OverviewRow label="Name" value={getScalarSection(profileData, 'personal').full_name || 'Not added'} />
                <OverviewRow label="Occupation" value={getScalarSection(profileData, 'professional').primary_occupation || 'Not added'} />
                <OverviewRow label="Email" value={accountEmail || 'Not added'} />
                <OverviewRow label="Location" value={[
                  getScalarSection(profileData, 'contact').current_city,
                  countries.find((country) => country.code === getScalarSection(profileData, 'contact').current_country)?.name,
                ].filter(Boolean).join(', ') || 'Not added'} />
              </dl>
              <h3 className="mt-5 text-sm font-semibold text-[#17211B]">Required documents</h3>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {profileDocumentTypes.filter((item) => item.required).map((item) => {
                  const latest = documents
                    .filter((document) => document.document_type === item.type)
                    .sort((left, right) => right.created_at.localeCompare(left.created_at))[0];
                  const status = !latest
                    ? 'Not submitted'
                    : latest.review_status === 'approved'
                      ? 'Approved'
                      : latest.review_status === 'pending_review'
                        ? 'Pending review'
                        : latest.review_status === 'corrections_requested'
                          ? 'Changes requested'
                          : 'Rejected';
                  return (
                    <li key={item.type} className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EBE3] px-3 py-2 text-sm">
                      <span className="text-[#526057]">{item.label}</span>
                      <span className="shrink-0 font-medium text-[#17211B]">{status}</span>
                    </li>
                  );
                })}
              </ul>
              {JSON.stringify(profileData) !== JSON.stringify(savedProfileData) && (
                <p role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  Save your changed profile sections before submitting. Your unsaved information will remain in the editor.
                </p>
              )}
              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#E8EEE6] pt-5">
                <button type="button" onClick={() => setIsReviewingProfile(false)} className={quietButtonClassName}>Back to editing</button>
                <button
                  type="button"
                  disabled={
                    isSubmitting
                    || JSON.stringify(profileData) !== JSON.stringify(savedProfileData)
                    || completion.percentage < 100
                    || reviewStatus === 'pending_review'
                    || reviewStatus === 'approved'
                  }
                  onClick={() => {
                    setIsReviewingProfile(false);
                    void submitForReview();
                  }}
                  className={actionClassName}
                >
                  {isSubmitting
                    ? <><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Submitting…</>
                    : 'Submit profile for Admin review'}
                </button>
              </div>
            </section>
          </div>
        )}
        </>
        ) : isLoading ? (
          <div className="flex min-h-56 items-center justify-center gap-3 rounded-3xl border border-[#DCE5DA] bg-white text-sm text-[#526057]" role="status">
            <LoaderCircle size={20} className="animate-spin text-[#108A00]" aria-hidden="true" />
            Loading your profile…
          </div>
        ) : (
          <>
            <ProfileOverview
              profileData={profileData}
              documents={documents}
              reviewStatus={reviewStatus}
              reviewNote={reviewNote}
              verifiedAt={verifiedAt}
              completion={completion}
              accountEmail={accountEmail}
              titles={titles}
              skills={skills}
              onEdit={(section) => {
                if (section) {
                  setEditorStepIndex(profileEditorSteps.findIndex((step) => step.section === section));
                }
                setIsEditingProfile(true);
              }}
              onContinue={openNextIncompleteSection}
            />
            <RoleApplications userId={user.id} />
          </>
        )}
      </div>
    </motion.main>
  );
}

function ProfileOverview({
  profileData,
  documents,
  reviewStatus,
  reviewNote,
  verifiedAt,
  completion,
  accountEmail,
  titles,
  skills,
  onEdit,
  onContinue,
}: {
  profileData: ProfileData;
  documents: ProfileDocument[];
  reviewStatus: ProfileRow['review_status'];
  reviewNote: string | null;
  verifiedAt: string | null;
  completion: ReturnType<typeof getProfileCompletion>;
  accountEmail: string;
  titles: ProfessionalTitle[];
  skills: ProfileSkill[];
  onEdit: (section?: ProfileSectionKey) => void;
  onContinue: () => void;
}) {
  const personal = getScalarSection(profileData, 'personal');
  const contact = getScalarSection(profileData, 'contact');
  const professional = getScalarSection(profileData, 'professional');
  const preferences = getScalarSection(profileData, 'job_preferences');
  const skillEntries = getRepeatedSection(profileData, 'skills');
  const workEntries = getRepeatedSection(profileData, 'work_experience');
  const educationEntries = getRepeatedSection(profileData, 'education');
  const languageEntries = getRepeatedSection(profileData, 'languages');
  const certificationEntries = getRepeatedSection(profileData, 'certifications');
  const requiredSections = profileSections.filter((section) => section.requiredForCompletion);
  const incompleteSections = requiredSections.filter((section) =>
    !isSectionComplete(section.key, profileData, accountEmail),
  );
  const latestDocuments = new Map<DocumentType, ProfileDocument>();
  for (const document of documents) {
    const current = latestDocuments.get(document.document_type);
    if (!current || document.created_at > current.created_at) {
      latestDocuments.set(document.document_type, document);
    }
  }
  const titleName = titles.find((title) => title.id === professional.professional_title_id)?.name;
  const countryName = (countryCode: string | undefined): string =>
    countryCode ? countries.find((country) => country.code === countryCode)?.name ?? countryCode : '';
  const documentStatusText = (document: ProfileDocument) => {
    if (document.review_status === 'approved') return 'Approved';
    if (document.review_status === 'pending_review') return 'Pending review';
    if (document.review_status === 'corrections_requested') return 'Changes requested';
    return 'Rejected — replacement needed';
  };
  const reviewText = verifiedAt
    ? 'Verified'
    : reviewStatus === 'pending_review'
      ? 'Pending review'
      : reviewStatus === 'corrections_requested'
        ? 'Changes requested'
        : 'Not submitted';
  const reviewTone = verifiedAt
    ? 'bg-[#EFF8EC] text-[#24551C]'
    : reviewStatus === 'pending_review'
      ? 'bg-blue-50 text-blue-800'
      : reviewStatus === 'corrections_requested'
        ? 'bg-amber-50 text-amber-900'
        : 'bg-[#F7F9F7] text-[#526057]';
  const display = (value: string | undefined): string | null => value?.trim() || null;
  const summaryLine = (...values: (string | undefined)[]): string | null => {
    const presentValues = values.map((value) => value?.trim()).filter((value): value is string => Boolean(value));
    return presentValues.length ? presentValues.join(' · ') : null;
  };
  const primarySkills = skillEntries
    .map((entry) => skills.find((skill) => skill.id === entry.skill_id)?.name ?? entry.skill_id)
    .filter((name): name is string => Boolean(name));

  return (
    <div className="space-y-6">
      {reviewNote && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">Admin requested profile changes</p>
          <p className="mt-1 leading-6">{reviewNote}</p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.6fr)]">
        <section className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="overview-completion-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="overview-completion-title" className="text-lg font-semibold text-[#17211B]">Profile completion</h2>
              <p className="mt-1 text-sm text-[#526057]">
                {completion.completeSections}/{completion.totalSections} required sections · {completion.completeDocuments}/{completion.totalDocuments} required documents
              </p>
            </div>
            <span className="text-3xl font-semibold text-[#108A00]" aria-label={`${completion.percentage}% complete`}>{completion.percentage}%</span>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#E8EEE6]" role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion.percentage}>
            <div className="h-full rounded-full bg-[#108A00] transition-all" style={{ width: `${completion.percentage}%` }} />
          </div>
          <p className="mt-3 text-xs leading-5 text-[#526057]">
            Add details over time. Your account remains a Job Seeker while profile verification is separate from role approval.
          </p>
          <button type="button" onClick={onContinue} className={`${actionClassName} mt-5`}>
            Continue profile
          </button>
        </section>

        <section className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="overview-verification-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="overview-verification-title" className="text-lg font-semibold text-[#17211B]">Document verification</h2>
            {verifiedAt && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF8EC] px-2.5 py-1 text-xs font-semibold text-[#24551C]">
                <BadgeCheck size={15} aria-hidden="true" /> Verified
              </span>
            )}
          </div>
          <span className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${reviewTone}`}>{reviewText}</span>
          <p className="mt-3 text-sm leading-6 text-[#526057]">
            {verifiedAt
              ? `Admin approved your documents on ${new Date(verifiedAt).toLocaleDateString()}.`
              : reviewStatus === 'pending_review'
                ? 'Your submitted documents are being reviewed by Admin.'
                : reviewStatus === 'corrections_requested'
                  ? 'Review the Admin notes and update the requested items.'
                  : 'The Verified badge appears only after Admin approves your submitted documents.'}
          </p>
        </section>
      </div>

      {incompleteSections.length > 0 && (
        <section className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-6" aria-labelledby="incomplete-items-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="incomplete-items-title" className="text-lg font-semibold text-[#17211B]">Items to complete</h2>
              <p className="mt-1 text-sm text-[#526057]">Continue any section when it is convenient.</p>
            </div>
            <button type="button" onClick={() => onEdit(incompleteSections[0].key)} className={quietButtonClassName}>Complete next item</button>
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {incompleteSections.map((section) => (
              <li key={section.key} className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F9F7] px-4 py-3">
                <span className="text-sm text-[#526057]">{section.title} — incomplete</span>
                <button type="button" onClick={() => onEdit(section.key)} className="shrink-0 text-sm font-semibold text-[#108A00] hover:text-[#0B6B00]">
                  Complete
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-2" aria-label="Saved profile information">
        <OverviewCard
          title="Personal summary"
          onEdit={() => onEdit('personal')}
          hasDetails={Boolean(personal.full_name || personal.nationality || personal.date_of_birth || personal.national_id)}
        >
          <OverviewRow label="Name" value={display(personal.full_name)} />
          <OverviewRow label="Nationality" value={display(countryName(personal.nationality))} />
          <OverviewRow label="Age" value={calculateAge(personal.date_of_birth ?? '')?.toString() ?? null} />
          <OverviewRow label="Identity information" value={personal.national_id ? 'On file — private' : null} />
        </OverviewCard>

        <OverviewCard
          title="Contact and location"
          onEdit={() => onEdit('contact')}
          hasDetails={Boolean(accountEmail || contact.primary_phone || contact.current_city || contact.current_country || contact.current_address)}
        >
          <OverviewRow label="Email" value={display(accountEmail)} />
          <OverviewRow label="Phone" value={display(contact.primary_phone)} />
          <OverviewRow label="Location" value={summaryLine(contact.current_city, countryName(contact.current_country))} />
          <OverviewRow label="Address" value={contact.current_address ? 'On file — private' : null} />
        </OverviewCard>

        <OverviewCard
          title="Professional summary"
          onEdit={() => onEdit('professional')}
          hasDetails={Boolean(titleName || professional.primary_occupation || professional.industry || professional.summary)}
        >
          <OverviewRow label="Professional title" value={display(titleName)} />
          <OverviewRow label="Occupation" value={display(professional.primary_occupation)} />
          <OverviewRow label="Industry" value={display(professional.industry)} />
          <OverviewRow label="Summary" value={display(professional.summary)} />
        </OverviewCard>

        <OverviewCard title="Skills" onEdit={() => onEdit('skills')} hasDetails={primarySkills.length > 0}>
          <OverviewRow label="Skills" value={primarySkills.length ? primarySkills.join(', ') : null} />
        </OverviewCard>

        <OverviewCard
          title="Experience"
          onEdit={() => onEdit('work_experience')}
          hasDetails={workEntries.some((entry) => Boolean(summaryLine(entry.job_title, entry.company, entry.location, entry.start_date, entry.end_date)))}
        >
          {workEntries.map((entry, index) => (
            <OverviewRow key={`work-${index}`} label={`Experience ${index + 1}`} value={summaryLine(entry.job_title, entry.company, entry.location, entry.start_date, entry.end_date)} />
          ))}
        </OverviewCard>

        <OverviewCard
          title="Education"
          onEdit={() => onEdit('education')}
          hasDetails={educationEntries.some((entry) => Boolean(summaryLine(entry.qualification, entry.institution, entry.field, entry.location)))}
        >
          {educationEntries.map((entry, index) => (
            <OverviewRow key={`education-${index}`} label={`Education ${index + 1}`} value={summaryLine(entry.qualification, entry.institution, entry.field, entry.location)} />
          ))}
        </OverviewCard>

        <OverviewCard
          title="Languages"
          onEdit={() => onEdit('languages')}
          hasDetails={languageEntries.some((entry) => Boolean(summaryLine(entry.language, entry.proficiency)))}
        >
          {languageEntries.map((entry, index) => (
            <OverviewRow key={`language-${index}`} label={`Language ${index + 1}`} value={summaryLine(entry.language, entry.proficiency)} />
          ))}
        </OverviewCard>

        <OverviewCard
          title="Certifications"
          onEdit={() => onEdit('certifications')}
          hasDetails={certificationEntries.some((entry) => Boolean(summaryLine(entry.name, entry.issuer, entry.expiry_date)))}
        >
          {certificationEntries.map((entry, index) => (
            <OverviewRow key={`certification-${index}`} label={`Certification ${index + 1}`} value={summaryLine(entry.name, entry.issuer, entry.expiry_date)} />
          ))}
        </OverviewCard>

        <OverviewCard
          title="Job preferences"
          onEdit={() => onEdit('job_preferences')}
          hasDetails={Boolean(preferences.desired_job_title || preferences.preferred_industries || preferences.preferred_countries || preferences.any_country === 'true' || preferences.availability)}
        >
          <OverviewRow label="Desired role" value={display(preferences.desired_job_title)} />
          <OverviewRow label="Preferred industries" value={display(preferences.preferred_industries)} />
          <OverviewRow label="Preferred countries" value={preferences.any_country === 'true' ? 'Open to any country' : display(preferences.preferred_countries)} />
          <OverviewRow label="Availability" value={display(preferences.availability)} />
        </OverviewCard>

        <OverviewCard title="Profile document status" onEdit={() => onEdit('personal')} hasDetails={latestDocuments.size > 0}>
          {profileDocumentTypes.map((item) => {
            const document = latestDocuments.get(item.type);
            return document ? (
              <OverviewRow key={item.type} label={item.label} value={documentStatusText(document)} />
            ) : null;
          })}
        </OverviewCard>
      </section>
    </div>
  );
}

function OverviewCard({ title, onEdit, hasDetails, children }: { title: string; onEdit: () => void; hasDetails: boolean; children: ReactNode }) {
  if (!hasDetails) return null;

  return (
    <section className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-[#17211B]">{title}</h2>
        <button type="button" onClick={onEdit} className="text-sm font-semibold text-[#108A00] hover:text-[#0B6B00]">Edit</button>
      </div>
      <dl className="space-y-3">{children}</dl>
    </section>
  );
}

function OverviewRow({ label, value }: { label: string; value: string | null }) {
  if (!value?.trim()) return null;

  return (
    <div>
      <dt className="text-xs font-medium text-[#718074]">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap break-words text-sm text-[#17211B]">{value}</dd>
    </div>
  );
}

function ScalarSectionForm({
  section,
  values,
  email,
  titles,
  onChange,
}: {
  section: ProfileSectionKey;
  values: ProfileValues;
  email: string;
  titles: ProfessionalTitle[];
  onChange: (section: ProfileSectionKey, key: string, value: string) => void;
}) {
  const fields = scalarFields[section] ?? [];
  const age = section === 'personal' ? calculateAge(values.date_of_birth ?? '') : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const fieldId = `field-${section}-${field.key}`;
        const value = field.key === 'email' ? email : values[field.key] ?? '';
        const isAge = field.key === 'age';
        const isWide = field.type === 'textarea' || field.type === 'countries';
        let control;

        if (isAge) {
          control = (
            <input id={fieldId} type="text" readOnly value={age === null ? '' : String(age)} placeholder="Calculated from date of birth" className={`${sectionInputClassName} bg-[#F7F9F7]`} />
          );
        } else if (field.type === 'textarea') {
          control = (
            <textarea
              id={fieldId}
              rows={4}
              value={value}
              onChange={(event) => onChange(section, field.key, event.target.value)}
              className={sectionInputClassName}
            />
          );
        } else if (field.type === 'select') {
          control = (
            <select id={fieldId} value={value} onChange={(event) => onChange(section, field.key, event.target.value)} className={sectionInputClassName}>
              <option value="">Select…</option>
              {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          );
        } else if (field.type === 'country') {
          control = (
            <select id={fieldId} value={value} onChange={(event) => onChange(section, field.key, event.target.value)} className={sectionInputClassName}>
              <option value="">Select a country…</option>
              {countries.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
            </select>
          );
        } else if (field.type === 'title') {
          control = (
            <select id={fieldId} value={value} onChange={(event) => onChange(section, field.key, event.target.value)} className={sectionInputClassName}>
              <option value="">Select a title…</option>
              {titles.map((title) => <option key={title.id} value={title.id}>{title.name}</option>)}
            </select>
          );
        } else if (field.type === 'countries') {
          const selected = value.split(',').filter(Boolean);
          control = (
            <>
              <select
                id={fieldId}
                multiple
                value={selected}
                onChange={(event) => onChange(section, field.key, Array.from(event.target.selectedOptions, (option) => option.value).join(','))}
                className={`${sectionInputClassName} min-h-32`}
              >
                {countries.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
              </select>
              <p className="mt-1 text-xs text-[#718074]">Use Ctrl / Command to select more than one country.</p>
            </>
          );
        } else if (field.key === 'any_country') {
          control = (
            <label className="mt-3 flex min-h-11 items-center gap-2 text-sm text-[#17211B]">
              <input
                id={fieldId}
                type="checkbox"
                checked={value === 'true'}
                onChange={(event) => onChange(section, field.key, String(event.target.checked))}
                className="h-4 w-4 accent-[#108A00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]"
              />
              Any country
            </label>
          );
        } else {
          control = (
            <input
              id={fieldId}
              type={field.type ?? 'text'}
              min={field.type === 'number' ? '0' : undefined}
              readOnly={field.key === 'email'}
              value={value}
              placeholder={field.placeholder}
              onChange={(event) => onChange(section, field.key, event.target.value)}
              className={`${sectionInputClassName} ${field.key === 'email' ? 'bg-[#F7F9F7]' : ''}`}
            />
          );
        }

        return (
          <div key={field.key} className={isWide ? 'sm:col-span-2' : ''}>
            {field.key !== 'any_country' && (
              <label htmlFor={fieldId} className="text-sm font-medium text-[#17211B]">
                {field.label}
                {field.required && <span className="ml-1 text-[#108A00]">*</span>}
              </label>
            )}
            {control}
          </div>
        );
      })}
      {section === 'personal' && (
        <div className="sm:col-span-2">
          <p className="text-xs leading-5 text-[#526057]">
            You must be 18–50 years old to create a Job Seeker profile. Age is calculated from your date of birth.
          </p>
          {age !== null && (age < 18 || age > 50) && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-700">
              The date of birth must result in an age between 18 and 50.
            </p>
          )}
        </div>
      )}
      {section === 'contact' && (
        <p className="sm:col-span-2 text-xs leading-5 text-[#526057]">
          Exact address details are visible only to you and authorized Admin reviewers, never to Employers or Agents.
        </p>
      )}
    </div>
  );
}

function RepeatedSectionForm({
  section,
  entries,
  categories,
  skills,
  onChange,
  onAdd,
  onRemove,
}: {
  section: ProfileSectionKey;
  entries: ProfileValues[];
  categories: SkillCategory[];
  skills: ProfileSkill[];
  onChange: (section: ProfileSectionKey, index: number, key: string, value: string) => void;
  onAdd: (section: ProfileSectionKey) => void;
  onRemove: (section: ProfileSectionKey, index: number) => void;
}) {
  const fields = repeatedFields[section] ?? [];
  const heading = profileSections.find((item) => item.key === section)?.title ?? section;

  return (
    <div>
      {entries.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#C7D3C4] bg-[#F7F9F7] px-4 py-6 text-center">
          <p className="text-sm font-medium text-[#17211B]">Nothing added yet</p>
          <p className="mt-1 text-xs text-[#526057]">
            {section === 'education'
              ? 'Education is optional. Add an entry if you would like to include it.'
              : `Add ${heading.toLowerCase()} entries when you are ready.`}
          </p>
        </div>
      )}
      <div className="space-y-4">
        {(section === 'work_experience'
          ? entries
            .map((entry, index) => ({ entry, index }))
            .sort((left, right) =>
              (right.entry.start_date ?? '').localeCompare(left.entry.start_date ?? '')
              || left.index - right.index,
            )
          : entries.map((entry, index) => ({ entry, index }))
        ).map(({ entry, index }) => (
          <fieldset key={`${section}-${index}`} className="rounded-2xl border border-[#E5EBE3] p-4">
            <legend className="px-1 text-sm font-semibold text-[#17211B]">
              {heading} {index + 1}
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => {
                const fieldId = `field-${section}-${index}-${field.key}`;
                const value = entry[field.key] ?? '';
                const isWide = field.type === 'textarea' || field.key === 'primary' || field.key === 'is_current' || field.key === 'currently_studying';
                let control;

                if (field.type === 'textarea') {
                  control = (
                    <textarea
                      id={fieldId}
                      rows={3}
                      value={value}
                      onChange={(event) => onChange(section, index, field.key, event.target.value)}
                      className={sectionInputClassName}
                    />
                  );
                } else if (field.type === 'select') {
                  control = (
                    <select id={fieldId} value={value} onChange={(event) => onChange(section, index, field.key, event.target.value)} className={sectionInputClassName}>
                      <option value="">Select…</option>
                      {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  );
                } else if (field.type === 'category') {
                  control = (
                    <select
                      id={fieldId}
                      value={value}
                      onChange={(event) => {
                        onChange(section, index, 'category_id', event.target.value);
                        onChange(section, index, 'skill_id', '');
                      }}
                      className={sectionInputClassName}
                    >
                      <option value="">Select a category…</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  );
                } else if (field.type === 'skill') {
                  control = (
                    <select
                      id={fieldId}
                      value={value}
                      onChange={(event) => onChange(section, index, 'skill_id', event.target.value)}
                      className={sectionInputClassName}
                    >
                      <option value="">Select a skill…</option>
                      {skills
                        .filter((skill) => !entry.category_id || skill.category_id === entry.category_id)
                        .map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}
                    </select>
                  );
                } else if (field.key === 'primary' || field.key === 'is_current' || field.key === 'currently_studying') {
                  control = (
                    <label className="mt-3 flex min-h-11 items-center gap-2 text-sm text-[#17211B]">
                      <input
                        id={fieldId}
                        type="checkbox"
                        checked={value === 'true'}
                        onChange={(event) => onChange(section, index, field.key, String(event.target.checked))}
                        className="h-4 w-4 accent-[#108A00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]"
                      />
                      {field.label}
                    </label>
                  );
                } else {
                  control = (
                    <input
                      id={fieldId}
                      type={field.type ?? 'text'}
                      min={field.type === 'number' ? '0' : undefined}
                      value={value}
                      placeholder={field.placeholder}
                      onChange={(event) => onChange(section, index, field.key, event.target.value)}
                      className={sectionInputClassName}
                    />
                  );
                }

                return (
                  <div key={field.key} className={isWide ? 'sm:col-span-2' : ''}>
                    {field.key !== 'primary' && field.key !== 'is_current' && field.key !== 'currently_studying' && (
                      <label htmlFor={fieldId} className="text-sm font-medium text-[#17211B]">{field.label}</label>
                    )}
                    {control}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onRemove(section, index)}
              className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]"
            >
              <Trash2 size={15} aria-hidden="true" /> Remove entry
            </button>
          </fieldset>
        ))}
      </div>
      <button type="button" onClick={() => onAdd(section)} className={`${quietButtonClassName} mt-4`}>
        <Plus size={16} aria-hidden="true" /> Add {section === 'skills' ? 'skill' : section === 'work_experience' ? 'work experience' : section === 'education' ? 'education' : section === 'languages' ? 'language' : 'certification'}
      </button>
    </div>
  );
}
