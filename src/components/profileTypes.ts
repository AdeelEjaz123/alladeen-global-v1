export type ProfileSectionKey =
  | 'personal'
  | 'passport'
  | 'contact'
  | 'professional'
  | 'skills'
  | 'work_experience'
  | 'education'
  | 'certifications'
  | 'languages'
  | 'job_preferences';

export type ProfileValues = Record<string, string>;

export type ProfileData = Record<ProfileSectionKey, ProfileValues | ProfileValues[]>;

export type DocumentType =
  | 'profile_photo'
  | 'cv'
  | 'national_id_front'
  | 'national_id_back'
  | 'police_certificate'
  | 'family_registration_certificate'
  | 'medical_certificate'
  | 'passport'
  | 'education_certificate'
  | 'experience_certificate'
  | 'professional_certificate'
  | 'driving_licence';

export type ProfileDocument = {
  id: string;
  document_type: DocumentType;
  storage_path: string;
  file_name: string;
  content_type: string;
  file_size: number;
  review_status: 'pending_review' | 'approved' | 'corrections_requested' | 'rejected';
  review_note: string | null;
  created_at: string;
};

export type ProfessionalTitle = {
  id: string;
  name: string;
};

export type SkillCategory = {
  id: string;
  name: string;
};

export type ProfileSkill = {
  id: string;
  category_id: string;
  name: string;
};

export type ProfileRow = {
  profile_data: unknown;
  review_status: 'draft' | 'pending_review' | 'corrections_requested' | 'approved';
  review_note: string | null;
  verified_at: string | null;
};

export const blankProfileData: ProfileData = {
  personal: {},
  passport: {},
  contact: {},
  professional: {},
  skills: [],
  work_experience: [],
  education: [],
  certifications: [],
  languages: [],
  job_preferences: {},
};

const countryCodes = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO
JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ
MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA
RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR
TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`;

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

export const countries = countryCodes
  .trim()
  .split(/\s+/)
  .map((code) => ({ code, name: regionNames.of(code) ?? code }))
  .sort((left, right) => left.name.localeCompare(right.name));

export const profileSections: {
  key: ProfileSectionKey;
  title: string;
  description: string;
  requiredForCompletion: boolean;
  repeated: boolean;
}[] = [
  { key: 'personal', title: 'Personal details', description: 'Basic identity details and age eligibility.', requiredForCompletion: true, repeated: false },
  { key: 'passport', title: 'Passport', description: 'Add passport details now or return to this later.', requiredForCompletion: false, repeated: false },
  { key: 'contact', title: 'Contact and location', description: 'How employers can reach you and where you are based.', requiredForCompletion: true, repeated: false },
  { key: 'professional', title: 'Professional profile', description: 'Your primary occupation, industry, and professional summary.', requiredForCompletion: true, repeated: false },
  { key: 'skills', title: 'Skills', description: 'Choose structured skills and indicate your proficiency.', requiredForCompletion: true, repeated: true },
  { key: 'work_experience', title: 'Work experience', description: 'Add your work history, newest role first. Experience certificates are optional.', requiredForCompletion: false, repeated: true },
  { key: 'education', title: 'Education', description: 'Education is optional. Trade workers can skip this section.', requiredForCompletion: false, repeated: true },
  { key: 'certifications', title: 'Certifications and licences', description: 'Add professional qualifications and licences if you have them.', requiredForCompletion: false, repeated: true },
  { key: 'languages', title: 'Languages', description: 'Add each language and your overall proficiency.', requiredForCompletion: false, repeated: true },
  { key: 'job_preferences', title: 'Job preferences', description: 'Tell us where and how you would like to work.', requiredForCompletion: false, repeated: false },
];

export const profileDocumentTypes: {
  type: DocumentType;
  label: string;
  description: string;
  required: boolean;
}[] = [
  { type: 'profile_photo', label: 'Profile photo', description: 'A clear recent portrait.', required: true },
  { type: 'cv', label: 'CV / Resume', description: 'Upload your own current CV. CV generation is not included.', required: true },
  { type: 'national_id_front', label: 'CNIC / National ID — front', description: 'Front side of your national identity document.', required: true },
  { type: 'national_id_back', label: 'CNIC / National ID — back', description: 'Back side of your national identity document.', required: true },
  { type: 'police_certificate', label: 'Police character certificate', description: 'Current certificate, if available for your location.', required: true },
  { type: 'family_registration_certificate', label: 'Family Registration Certificate', description: 'Upload the relevant family registration document.', required: true },
  { type: 'medical_certificate', label: 'Medical certificate', description: 'Current medical certificate.', required: true },
  { type: 'passport', label: 'Passport', description: 'Optional; add details and upload later if you do not have one yet.', required: false },
  { type: 'education_certificate', label: 'Education certificate', description: 'Optional supporting qualification document.', required: false },
  { type: 'experience_certificate', label: 'Experience certificate', description: 'Optional employment evidence.', required: false },
  { type: 'professional_certificate', label: 'Professional certificate', description: 'Optional trade, professional, or licence certificate.', required: false },
  { type: 'driving_licence', label: 'Driving licence', description: 'Optional driving licence.', required: false },
];

export function emptyProfileValues(): ProfileValues {
  return {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseValues(value: unknown): ProfileValues {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter((entry): entry is [string, string | boolean] =>
        typeof entry[1] === 'string' || typeof entry[1] === 'boolean',
      )
      .map(([key, fieldValue]) => [key, String(fieldValue)]),
  );
}

export function parseProfileData(value: unknown): ProfileData {
  if (!isRecord(value)) return structuredClone(blankProfileData);

  const parsed = structuredClone(blankProfileData);
  for (const section of profileSections) {
    const sectionValue = value[section.key];
    if (section.repeated) {
      parsed[section.key] = Array.isArray(sectionValue)
        ? sectionValue.filter(isRecord).map(parseValues)
        : [];
    } else {
      parsed[section.key] = parseValues(sectionValue);
    }
  }
  return parsed;
}

export function getScalarSection(data: ProfileData, key: ProfileSectionKey): ProfileValues {
  const value = data[key];
  return Array.isArray(value) ? {} : value;
}

export function getRepeatedSection(data: ProfileData, key: ProfileSectionKey): ProfileValues[] {
  const value = data[key];
  return Array.isArray(value) ? value : [];
}

export function calculateAge(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null;
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  if (!year || !month || !day) return null;
  const today = new Date();
  let age = today.getFullYear() - year;
  if (
    today.getMonth() + 1 < month
    || (today.getMonth() + 1 === month && today.getDate() < day)
  ) age -= 1;
  return age;
}

export function isSectionComplete(key: ProfileSectionKey, data: ProfileData, accountEmail: string): boolean {
  if (key === 'personal') {
    const section = getScalarSection(data, key);
    const age = calculateAge(section.date_of_birth ?? '');
    return Boolean(
      section.full_name?.trim()
      && section.father_name?.trim()
      && age !== null && age >= 18 && age <= 50
      && section.gender
      && section.nationality
      && section.marital_status
      && section.national_id?.trim(),
    );
  }

  if (key === 'contact') {
    const section = getScalarSection(data, key);
    return Boolean(
      accountEmail
      && section.primary_phone?.trim()
      && section.current_country
      && section.current_city?.trim(),
    );
  }

  if (key === 'professional') {
    const section = getScalarSection(data, key);
    return Boolean(
      section.professional_title_id
      && section.primary_occupation?.trim()
      && section.industry?.trim(),
    );
  }

  if (key === 'skills') {
    return getRepeatedSection(data, key).some((skill) =>
      Boolean(skill.skill_id && skill.primary === 'true'),
    );
  }

  return true;
}

export function getProfileCompletion(data: ProfileData, docs: ProfileDocument[], accountEmail: string) {
  const requiredSections = profileSections.filter((section) => section.requiredForCompletion);
  const requiredDocuments = profileDocumentTypes.filter((document) => document.required);
  const completeSections = requiredSections.filter((section) =>
    isSectionComplete(section.key, data, accountEmail),
  ).length;
  const latestDocuments = new Map<DocumentType, ProfileDocument>();
  for (const document of docs) {
    const current = latestDocuments.get(document.document_type);
    if (!current || document.created_at > current.created_at) {
      latestDocuments.set(document.document_type, document);
    }
  }
  const completeDocuments = requiredDocuments.filter((document) => {
    const latestDocument = latestDocuments.get(document.type);
    return latestDocument !== undefined && latestDocument.review_status !== 'rejected';
  }).length;
  const total = requiredSections.length + requiredDocuments.length;

  return {
    percentage: Math.round(((completeSections + completeDocuments) / total) * 100),
    completeSections,
    totalSections: requiredSections.length,
    completeDocuments,
    totalDocuments: requiredDocuments.length,
  };
}
