import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  Eye,
  FileUp,
  FileText,
  UserRound,
  MapPin,
  BriefcaseBusiness,
  Sparkles,
  GraduationCap,
  Languages,
  Award,
  SlidersHorizontal,
  Users,
  type LucideIcon,
  LoaderCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { apiDownload, apiGet, apiSend, apiUpload } from '../lib/api';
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
import CandidateAgentCard from './agent/CandidateAgentCard';
import JobSeekerJobs from './JobSeekerJobs';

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
  {
    title: 'Identity documents',
    description: 'Upload your profile photo and both sides of your national ID.',
    documents: ['profile_photo', 'national_id_front', 'national_id_back'],
  },
  {
    title: 'CV & passport',
    description: 'Upload your CV. A passport document is optional and can be added later.',
    documents: ['cv', 'passport'],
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
    return { proficiency: 'Beginner', years_experience: '', primary: 'true' };
  }
  if (section === 'work_experience') return { is_current: 'false' };
  if (section === 'education') return { currently_studying: 'false' };
  return {};
}

function normalizeSkillEntries(entries: ProfileValues[], catalog: ProfileSkill[]): ProfileValues[] {
  return entries.map((entry) => {
    const skill = catalog.find((item) => item.id === entry.skill_id);
    return skill ? { ...entry, category_id: skill.category_id } : entry;
  });
}

function formatBytes(size: number | string) {
  const bytes = Number(size);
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

export default function JobSeekerDashboard({
  user,
  onOpenWorkspace,
  initialSection = 'available-jobs',
}: {
  user: User;
  onOpenWorkspace: (role: 'agent' | 'employer' | 'training_institution') => void;
  initialSection?: 'available-jobs' | 'profile-overview' | 'career-agent';
}) {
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
  const [previewingDocumentId, setPreviewingDocumentId] = useState<string | null>(null);
  const [documentPreview, setDocumentPreview] = useState<{
    document: ProfileDocument;
    objectUrl: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingSection, setIsSavingSection] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeWorkspaceSection, setActiveWorkspaceSection] = useState<'available-jobs' | 'profile-overview' | 'career-agent'>(initialSection);

  useEffect(() => {
    setActiveWorkspaceSection(initialSection);
  }, [initialSection]);

  const accountEmail = user.email ?? '';

  useEffect(() => {
    if (!documentPreview) return;
    return () => URL.revokeObjectURL(documentPreview.objectUrl);
  }, [documentPreview]);

  const loadDashboard = useCallback(async () => {
    try {
      const [row, loadedDocuments, catalogs] = await Promise.all([
        apiGet<ProfileRow>('/profile'),
        apiGet<ProfileDocument[]>('/documents'),
        apiGet<{
          titles: ProfessionalTitle[];
          categories: SkillCategory[];
          skills: ProfileSkill[];
        }>('/profile/catalogs'),
      ]);

      setProfileExists(Boolean(row.created_at));
      const loadedProfileData = parseProfileData(row?.profile_data);

      // Auto-fill basic info from Google/Auth metadata if not already saved
      const metaFullName = typeof user.user_metadata?.full_name === 'string'
        ? user.user_metadata.full_name.trim()
        : typeof user.user_metadata?.name === 'string'
          ? user.user_metadata.name.trim()
          : '';
      const personalSec = getScalarSection(loadedProfileData, 'personal');
      if (!personalSec.full_name?.trim() && metaFullName) {
        loadedProfileData.personal = { ...personalSec, full_name: metaFullName };
      }
      const contactSec = getScalarSection(loadedProfileData, 'contact');
      if (!contactSec.email?.trim() && user.email) {
        loadedProfileData.contact = { ...contactSec, email: user.email };
      }

      loadedProfileData.skills = normalizeSkillEntries(
        getRepeatedSection(loadedProfileData, 'skills'),
        catalogs.skills,
      );
      setProfileData(loadedProfileData);
      setSavedProfileData(loadedProfileData);
      setReviewStatus(row?.review_status ?? 'draft');
      setReviewNote(row?.review_note ?? null);
      setVerifiedAt(row?.verified_at ?? null);
      setDocuments(loadedDocuments);
      setTitles(catalogs.titles);
      setCategories(catalogs.categories);
      setSkills(catalogs.skills);
    } catch (error) {
      setErrorMessage(`The dashboard API could not load your data. Check that the backend is running and its migrations have been applied. ${messageFromError(error)}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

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
    setProfileData((current) => {
      const currentEntries = getRepeatedSection(current, section);
      const nextEntries = currentEntries.map((entry, entryIndex) => {
        if (entryIndex !== index) return entry;
        if (section === 'skills' && key === 'skill_id') {
          const selectedSkill = skills.find((skill) => skill.id === value);
          return {
            ...entry,
            skill_id: value,
            category_id: selectedSkill?.category_id ?? entry.category_id ?? '',
          };
        }
        return { ...entry, [key]: value };
      });
      return { ...current, [section]: nextEntries };
    });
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
      const entries = getRepeatedSection(profileData, section);
      sectionData = section === 'skills' ? normalizeSkillEntries(entries, skills) : entries;
    } else {
      sectionData = getScalarSection(profileData, section);
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const savedProfile = await apiSend<ProfileRow>(`/profile/sections/${section}`, 'PUT', {
        section_data: sectionData,
      });
      setProfileExists(true);
      setProfileData((current) => ({ ...current, [section]: sectionData }));
      setSavedProfileData((current) => ({ ...current, [section]: sectionData }));
      setReviewStatus(savedProfile.review_status);
      setReviewNote(savedProfile.review_note);
      setVerifiedAt(savedProfile.verified_at);
      setSuccessMessage('Section saved. You can continue later and resume where you left off.');
      return true;
    } catch (error) {
      setErrorMessage(`Could not save this section. ${messageFromError(error)}`);
      return false;
    }
  };

  const saveCurrentSection = async () => {
    const section = currentEditorStep.section;
    if (!section || isSavingSection) return;
    setIsSavingSection(true);
    try {
      await saveSection(section);
    } finally {
      setIsSavingSection(false);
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
    try {
      const uploaded = await apiUpload<ProfileDocument>('/documents', file, documentType);
      setDocuments((current) => [uploaded, ...current]);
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
      await apiSend<void>(`/documents/${document.id}`, 'DELETE');
      setDocuments((current) => current.filter((item) => item.id !== document.id));
      if (requiredDocumentTypes.has(document.document_type)) {
        setReviewStatus('draft');
        setReviewNote(null);
        setVerifiedAt(null);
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
      const blob = await apiDownload(`/documents/${document.id}/file`);
      const objectUrl = URL.createObjectURL(blob);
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

  const viewDocument = async (document: ProfileDocument) => {
    setPreviewingDocumentId(document.id);
    setErrorMessage(null);
    try {
      const blob = await apiDownload(`/documents/${document.id}/file`);
      setDocumentPreview({
        document,
        objectUrl: URL.createObjectURL(blob),
      });
    } catch (error) {
      setErrorMessage(`Could not open this document. ${messageFromError(error)}`);
    } finally {
      setPreviewingDocumentId(null);
    }
  };

  const submitForReview = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const submitted = await apiSend<ProfileRow>('/profile/submit', 'POST');
      setReviewStatus(submitted.review_status);
      setReviewNote(submitted.review_note);
      setVerifiedAt(submitted.verified_at);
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
            .sort((left, right) =>
              (right.updated_at ?? right.created_at).localeCompare(left.updated_at ?? left.created_at))[0];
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
  const reviewStatusTone = reviewStatus === 'corrections_requested'
    ? 'text-amber-900 bg-amber-50'
    : reviewStatus === 'pending_review'
        ? 'text-blue-900 bg-blue-50'
        : 'text-[#526057] bg-white/80 border border-[#DCE5DA]';
  const currentEditorStep = profileEditorSteps[editorStepIndex];
  const isDocumentStep = currentEditorStep.documents !== undefined;
  const isLastEditorStep = editorStepIndex === profileEditorSteps.length - 1;
  const workspaceLinks: Array<{
    id: 'available-jobs' | 'profile-overview' | 'career-agent';
    label: string;
    icon: typeof BriefcaseBusiness;
  }> = [
    { id: 'available-jobs', label: 'Find work', icon: BriefcaseBusiness },
    { id: 'profile-overview', label: 'My profile', icon: UserRound },
    { id: 'career-agent', label: 'Career agent', icon: Users },
  ];
  const navigateWorkspace = (id: 'available-jobs' | 'profile-overview' | 'career-agent') => {
    setActiveWorkspaceSection(id);
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <motion.main
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: 'easeOut' }}
      className="min-h-screen flex-1 bg-[radial-gradient(ellipse_at_top_right,_rgba(20,168,0,0.08),_transparent_34%),linear-gradient(180deg,_#F7FBF5_0%,_#F7F9F7_360px)] pb-16 pt-24 sm:pt-28"
    >
      <div className="mx-auto grid max-w-[1500px] gap-0 px-4 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8 lg:px-8 xl:gap-10">
        <aside className="mb-5 lg:sticky lg:top-24 lg:mb-0 lg:self-start">
          <div className="hidden border-b border-[#DCE5DA] pb-5 lg:block">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFF8EC] text-sm font-bold text-[#108A00] ring-1 ring-[#DCE5DA]">
                {(getScalarSection(profileData, 'personal').full_name || accountEmail).trim().slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#17211B]">
                  {getScalarSection(profileData, 'personal').full_name || 'Your workspace'}
                </p>
                <p className="truncate text-xs text-[#718074]">Job Seeker</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-[#526057]">Profile strength</span>
              <span className="font-semibold text-[#108A00]">{completion.percentage}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E8EEE6]" role="progressbar" aria-label="Profile strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion.percentage}>
              <div className="h-full rounded-full bg-[#108A00] transition-all" style={{ width: `${completion.percentage}%` }} />
            </div>
          </div>
          {!isEditingProfile ? (
          <nav aria-label="Job Seeker workspace" className="flex gap-1 overflow-x-auto border-b border-[#DCE5DA] pb-2 lg:block lg:space-y-1 lg:overflow-visible lg:border-0 lg:pb-0 lg:pt-4">
            <p className="hidden px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#89948C] lg:block">Workspace</p>
            {workspaceLinks.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => navigateWorkspace(id)}
                aria-current={activeWorkspaceSection === id ? 'location' : undefined}
                className={`inline-flex min-h-10 shrink-0 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors lg:flex lg:w-full ${
                  activeWorkspaceSection === id
                    ? 'bg-[#EFF8EC] text-[#0B6B00] lg:font-semibold'
                    : 'text-[#526057] hover:bg-[#F3F6F2] hover:text-[#17211B]'
                }`}
              >
                <Icon size={17} aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
          ) : (
            <div className="mt-4 border-t border-[#DCE5DA] pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#89948C]">Profile editor</p>
              <p className="mt-2 text-sm font-semibold text-[#17211B]">{currentEditorStep.title}</p>
              <p className="mt-1 text-xs text-[#718074]">Step {editorStepIndex + 1} of {profileEditorSteps.length}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E8EEE6]" role="progressbar" aria-label="Profile editor progress" aria-valuemin={1} aria-valuemax={profileEditorSteps.length} aria-valuenow={editorStepIndex + 1}>
                <div className="h-full rounded-full bg-[#108A00] transition-all" style={{ width: `${((editorStepIndex + 1) / profileEditorSteps.length) * 100}%` }} />
              </div>
            </div>
          )}
          {!isEditingProfile && <div className="mt-5 hidden border-t border-[#DCE5DA] pt-4 lg:block">
            <p className="text-xs leading-5 text-[#718074]">Build a stronger profile to help employers understand your experience and skills.</p>
            <button type="button" onClick={() => setIsEditingProfile(true)} className="mt-3 text-sm font-semibold text-[#108A00] hover:text-[#0B6B00]">
              Improve your profile <ArrowRight size={14} className="ml-1 inline" aria-hidden="true" />
            </button>
          </div>}
        </aside>
        <div className="min-w-0">
        <section className="relative isolate mb-8 overflow-hidden border-b border-[#DCE5DA] pb-8 pt-5 sm:pb-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#14A800]/[0.07] blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(#108A00_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_55%_70%_at_85%_35%,#000_10%,transparent_100%)]" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">
                <span className="h-2 w-2 rounded-full bg-[#108A00] shadow-[0_0_0_4px_rgba(16,138,0,0.12)]" />
                Job Seeker workspace
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-[#17211B] sm:text-4xl lg:text-[2.8rem]">
                {isEditingProfile
                  ? 'Edit your profile'
                  : getScalarSection(profileData, 'personal').full_name
                    ? <>Welcome back, <span className="text-[#108A00]">{getScalarSection(profileData, 'personal').full_name}</span></>
                    : 'Welcome to your dashboard'}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#526057] sm:text-base">
                {isEditingProfile
                  ? 'Update your profile in guided sections. Save progress as you go and return to this overview at any time.'
                  : 'Your profile, job matches, and next steps — all in one place. Keep your details current to make the most of every opportunity.'}
              </p>
            </div>
            <div className="relative flex flex-wrap items-center gap-2">
            {verifiedAt ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBDDB3] bg-white/80 px-3 py-2 text-sm font-semibold text-[#24551C]">
                <BadgeCheck size={18} aria-hidden="true" /> Verified
              </span>
            ) : (
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium ${reviewStatusTone}`}>
                {reviewStatus === 'pending_review' ? <Clock3 size={16} aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />}
                {profileStatusText}
              </span>
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              disabled={isSigningOut}
              className={quietButtonClassName}
            >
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
        </section>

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
              Passport, work history, education, certifications, languages, and preferences can be completed later. Education is not required for initial profile completion.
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
                      Save this section at any time, or save and continue to the next step.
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

                      {matches.length > 0 && (() => {
                        const latest = matches.reduce((current, document) =>
                          (document.updated_at ?? document.created_at) > (current.updated_at ?? current.created_at)
                            ? document
                            : current,
                        );
                        return (
                          <p className="mt-3 rounded-xl bg-[#F7F9F7] px-3 py-2 text-xs text-[#526057]">
                            Uploaded · {reviewStatusLabel(latest.review_status)}. Manage this file from your dashboard.
                          </p>
                        );
                      })()}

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
                disabled={editorStepIndex === 0 || isChangingEditorStep || isSavingSection || uploadingType !== null}
                onClick={() => void changeEditorStep(editorStepIndex - 1)}
                className={quietButtonClassName}
              >
                <ArrowLeft size={16} aria-hidden="true" /> Back
              </button>
              {currentEditorStep.section && (
                <button
                  type="button"
                  disabled={isChangingEditorStep || isSavingSection || uploadingType !== null}
                  onClick={() => void saveCurrentSection()}
                  className={quietButtonClassName}
                >
                  {isSavingSection
                    ? <><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Saving…</>
                    : `Save ${profileSections.find((section) => section.key === currentEditorStep.section)?.title ?? 'section'}`}
                </button>
              )}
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
                  disabled={isChangingEditorStep || isSavingSection || uploadingType !== null}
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
                    .sort((left, right) =>
                      (right.updated_at ?? right.created_at).localeCompare(left.updated_at ?? left.created_at))[0];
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
            {activeWorkspaceSection === 'available-jobs' && (
              <JobSeekerJobs
                completion={completion}
                onCompleteProfile={openNextIncompleteSection}
              />
            )}

            {activeWorkspaceSection === 'profile-overview' && (
              <div className="space-y-8">
                <div id="profile-overview" className="scroll-mt-24">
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
                    onEditDocuments={() => {
                      const documentStep = profileEditorSteps.findIndex((step) => step.documents?.length);
                      if (documentStep >= 0) setEditorStepIndex(documentStep);
                      setIsEditingProfile(true);
                    }}
                    onContinue={openNextIncompleteSection}
                    onViewDocument={(document) => void viewDocument(document)}
                    onDownloadDocument={(document) => void downloadDocument(document)}
                    onDeleteDocument={(document) => void deleteDocument(document)}
                    previewingDocumentId={previewingDocumentId}
                    deletingDocumentId={deletingDocumentId}
                  />
                </div>
                <RoleApplications onOpenWorkspace={onOpenWorkspace} />
              </div>
            )}

            {activeWorkspaceSection === 'career-agent' && (
              <div id="career-agent" className="scroll-mt-24">
                <CandidateAgentCard />
              </div>
            )}
          </>
        )}
        </div>
        {documentPreview && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#17211B]/65 p-3 sm:p-6"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setDocumentPreview(null);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="document-preview-title"
              className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <header className="flex items-start justify-between gap-4 border-b border-[#E8EEE6] p-4 sm:p-5">
                <div className="min-w-0">
                  <h2 id="document-preview-title" className="break-all text-base font-semibold text-[#17211B]">
                    {documentPreview.document.file_name}
                  </h2>
                  <p className="mt-1 text-xs text-[#526057]">
                    {reviewStatusLabel(documentPreview.document.review_status)} · Private preview
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDocumentPreview(null)}
                  className="shrink-0 rounded-lg p-2 text-[#526057] hover:bg-[#F1F4F0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00]"
                  aria-label="Close document preview"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </header>
              <div className="min-h-0 flex-1 overflow-auto bg-[#F1F4F0] p-3 sm:p-5">
                {documentPreview.document.content_type.startsWith('image/') ? (
                  <img
                    src={documentPreview.objectUrl}
                    alt={`Preview of ${documentPreview.document.file_name}`}
                    className="mx-auto max-h-[68vh] max-w-full rounded-xl object-contain"
                  />
                ) : documentPreview.document.content_type === 'application/pdf' ? (
                  <iframe
                    src={documentPreview.objectUrl}
                    title={`Preview of ${documentPreview.document.file_name}`}
                    className="h-[68vh] min-h-80 w-full rounded-xl border border-[#DCE5DA] bg-white"
                  />
                ) : (
                  <div className="mx-auto flex min-h-64 max-w-lg flex-col items-center justify-center rounded-2xl border border-[#DCE5DA] bg-white p-6 text-center">
                    <p className="font-semibold text-[#17211B]">Preview is not available for this file type.</p>
                    <p className="mt-2 text-sm leading-6 text-[#526057]">
                      Download the document to open it on your device. It remains private and accessible only to you and authorized Admin reviewers.
                    </p>
                  </div>
                )}
              </div>
              <footer className="flex justify-end gap-3 border-t border-[#E8EEE6] p-4 sm:p-5">
                <button type="button" onClick={() => setDocumentPreview(null)} className={quietButtonClassName}>
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void downloadDocument(documentPreview.document)}
                  className={actionClassName}
                >
                  <Download size={16} aria-hidden="true" /> Download
                </button>
              </footer>
            </section>
          </div>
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
  onEditDocuments,
  onContinue,
  onViewDocument,
  onDownloadDocument,
  onDeleteDocument,
  previewingDocumentId,
  deletingDocumentId,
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
  onEditDocuments: () => void;
  onContinue: () => void;
  onViewDocument: (document: ProfileDocument) => void;
  onDownloadDocument: (document: ProfileDocument) => void;
  onDeleteDocument: (document: ProfileDocument) => void;
  previewingDocumentId: string | null;
  deletingDocumentId: string | null;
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
  const titleName = titles.find((title) => title.id === professional.professional_title_id)?.name;
  const countryName = (countryCode: string | undefined): string =>
    countryCode ? countries.find((country) => country.code === countryCode)?.name ?? countryCode : '';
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

      <div className="grid divide-y divide-[#DCE5DA] border-y border-[#DCE5DA] lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.6fr)] lg:divide-x lg:divide-y-0">
        <section className="py-6 lg:pr-8" aria-labelledby="overview-completion-title">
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

        <section className="py-6 lg:pl-8" aria-labelledby="overview-verification-title">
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
        <section className="border-b border-[#DCE5DA] py-6" aria-labelledby="incomplete-items-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="incomplete-items-title" className="text-lg font-semibold text-[#17211B]">Items to complete</h2>
              <p className="mt-1 text-sm text-[#526057]">Continue any section when it is convenient.</p>
            </div>
            <button type="button" onClick={() => onEdit(incompleteSections[0].key)} className={quietButtonClassName}>Complete next item</button>
          </div>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {incompleteSections.map((section) => (
              <li key={section.key} className="flex items-center justify-between gap-3 border-t border-[#E8EEE6] py-3">
                <span className="text-sm text-[#526057]">{section.title} — incomplete</span>
                <button type="button" onClick={() => onEdit(section.key)} className="shrink-0 text-sm font-semibold text-[#108A00] hover:text-[#0B6B00]">
                  Complete
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid gap-x-12 md:grid-cols-2" aria-label="Saved profile information">
        <div className="col-span-full pb-1 pt-2">
          <h2 className="text-xl font-semibold tracking-tight text-[#17211B]">Your profile</h2>
          <p className="mt-1 text-sm text-[#526057]">Your career story, organized in one place.</p>
        </div>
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

      </section>

      <section className="border-t border-[#DCE5DA] py-6" aria-labelledby="uploaded-documents-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="uploaded-documents-title" className="text-lg font-semibold text-[#17211B]">Your uploaded documents</h2>
            <p className="mt-1 text-sm leading-6 text-[#526057]">
              View, download, or remove your files here. They are private and available only to you and authorized Admin reviewers.
            </p>
          </div>
          <button type="button" onClick={onEditDocuments} className={quietButtonClassName}>Upload or replace</button>
        </div>
        {documents.length === 0 ? (
          <p className="mt-4 border-y border-[#E8EEE6] py-5 text-sm text-[#526057]">
            You have not uploaded any documents yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#E8EEE6] border-y border-[#E8EEE6]">
            {documents
              .slice()
              .sort((left, right) =>
                (right.updated_at ?? right.created_at).localeCompare(left.updated_at ?? left.created_at))
              .map((document) => (
                <li key={document.id} className="py-5 first:pt-4 last:pb-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <FileText size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-[#108A00]" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#24551C]">
                        {profileDocumentTypes.find((item) => item.type === document.document_type)?.label ?? 'Profile document'}
                      </p>
                      <p className="mt-1 break-all text-sm font-medium text-[#17211B]">{document.file_name}</p>
                      <p className="mt-1 text-xs text-[#526057]">
                        {formatBytes(document.file_size)} · {new Date(document.updated_at ?? document.created_at).toLocaleDateString()}
                      </p>
                      <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${reviewStatusClass(document.review_status)}`}>
                        {reviewStatusLabel(document.review_status)}
                      </span>
                      {document.review_note && (
                        <p className="mt-2 text-xs leading-5 text-amber-900">{document.review_note}</p>
                      )}
                    </div>
                  </div>
                    <div className="flex shrink-0 flex-wrap gap-1">
                      <button
                        type="button"
                        disabled={previewingDocumentId === document.id}
                        onClick={() => onViewDocument(document)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#24551C] hover:bg-[#EFF8EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00] disabled:opacity-50"
                        aria-label={`View ${document.file_name}`}
                      >
                        {previewingDocumentId === document.id
                          ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                          : <Eye size={15} aria-hidden="true" />}
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadDocument(document)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#526057] hover:bg-[#F1F4F0] hover:text-[#108A00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00]"
                        aria-label={`Download ${document.file_name}`}
                      >
                        <Download size={15} aria-hidden="true" />
                        Download
                      </button>
                      <button
                        type="button"
                        disabled={deletingDocumentId === document.id}
                        onClick={() => onDeleteDocument(document)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#526057] hover:bg-red-50 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00] disabled:opacity-50"
                        aria-label={`Delete ${document.file_name}`}
                      >
                        {deletingDocumentId === document.id
                          ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                          : <Trash2 size={15} aria-hidden="true" />}
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function OverviewCard({ title, onEdit, hasDetails, children }: { title: string; onEdit: () => void; hasDetails: boolean; children: ReactNode }) {
  if (!hasDetails) return null;
  const icons: Record<string, LucideIcon> = {
    'Personal summary': UserRound,
    'Contact and location': MapPin,
    'Professional summary': BriefcaseBusiness,
    Skills: Sparkles,
    Experience: BriefcaseBusiness,
    Education: GraduationCap,
    Languages,
    Certifications: Award,
    'Job preferences': SlidersHorizontal,
  };
  const Icon = icons[title] ?? FileText;

  return (
    <section className="border-t border-[#DCE5DA] py-5 sm:py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-lg font-semibold text-[#17211B]">
          <Icon size={17} aria-hidden="true" className="text-[#108A00]" />
          {title}
        </h2>
        <button type="button" onClick={onEdit} className="rounded-full px-3 py-1.5 text-sm font-semibold text-[#108A00] transition-colors hover:bg-[#EFF8EC] hover:text-[#0B6B00]">Edit</button>
      </div>
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

function OverviewRow({ label, value }: { label: string; value: string | null }) {
  if (!value?.trim()) return null;

  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#718074]">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#17211B]">{value}</dd>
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
  const [countrySearch, setCountrySearch] = useState('');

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
          const filteredCountries = countries.filter((country) =>
            country.name.toLowerCase().includes(countrySearch.trim().toLowerCase()),
          );
          const selectedCountries = countries.filter((country) => selected.includes(country.code));
          control = (
            <div className="mt-1.5 overflow-hidden rounded-xl border border-[#DCE5DA] bg-white focus-within:border-[#108A00] focus-within:ring-2 focus-within:ring-[#108A00]/20">
              <div className="border-b border-[#E8EEE6] p-3">
                <input
                  id={fieldId}
                  type="search"
                  value={countrySearch}
                  onChange={(event) => setCountrySearch(event.target.value)}
                  placeholder="Search countries..."
                  aria-label="Search preferred countries"
                  className="w-full rounded-lg border border-[#DCE5DA] px-3 py-2.5 text-sm text-[#17211B] outline-none placeholder:text-[#89948B] focus:border-[#108A00]"
                />
                {selectedCountries.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedCountries.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => onChange(
                          section,
                          field.key,
                          selected.filter((code) => code !== country.code).join(','),
                        )}
                        className="inline-flex items-center gap-1 rounded-full bg-[#EFF8EC] px-2.5 py-1 text-xs font-medium text-[#24551C] hover:bg-[#DCEFD7]"
                        aria-label={`Remove ${country.name}`}
                      >
                        {country.name}<span aria-hidden="true">×</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="max-h-56 overflow-y-auto p-1.5" role="group" aria-label="Choose preferred countries">
                {filteredCountries.length ? filteredCountries.map((country) => (
                  <label
                    key={country.code}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-[#17211B] hover:bg-[#F7F9F7]"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(country.code)}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? [...selected, country.code]
                          : selected.filter((code) => code !== country.code);
                        onChange(section, field.key, next.join(','));
                      }}
                      className="h-4 w-4 accent-[#108A00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]"
                    />
                    {country.name}
                  </label>
                )) : (
                  <p className="px-3 py-4 text-center text-sm text-[#718074]">No countries match your search.</p>
                )}
              </div>
              <p className="border-t border-[#E8EEE6] px-3 py-2 text-xs text-[#718074]">
                {selectedCountries.length
                  ? `${selectedCountries.length} ${selectedCountries.length === 1 ? 'country' : 'countries'} selected`
                  : 'Select one or more countries.'}
              </p>
            </div>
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
