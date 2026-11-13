type JsonRecord = Record<string, unknown>;

const sensitiveDocumentTypes = new Set([
  'national_id_front',
  'national_id_back',
  'passport',
]);

const safeAddressFields = new Set([
  'city',
  'current_city',
  'current_country',
  'current_district',
  'current_province',
  'current_region',
  'current_state',
  'country',
  'district',
  'province',
  'region',
  'state',
]);

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizedKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toLowerCase();
}

function isAddressDetailKey(key: string): boolean {
  const normalized = normalizedKey(key);
  return /(?:^|_)(?:address|street)(?=_|\d|$)/.test(normalized)
    || /^(?:line_?\d+|house_?number|building_?number|flat_?number|apartment_?number|unit_?number|unit|apartment|postal_?code|postcode|zip_?code)$/.test(normalized);
}

function isSensitiveIdentityKey(key: string): boolean {
  const normalized = normalizedKey(key);
  return normalized.startsWith('national_id')
    || normalized.startsWith('cnic')
    || normalized.startsWith('passport');
}

function safeAddressLocation(value: JsonRecord): JsonRecord {
  const safe: JsonRecord = {};
  for (const [key, field] of Object.entries(value)) {
    const normalized = normalizedKey(key);
    if (safeAddressFields.has(normalized)) {
      safe[key] = field;
    } else if (normalized === 'location' && isRecord(field)) {
      safe[key] = safeAddressLocation(field);
    }
  }
  return safe;
}

function removeStreetAddressDetails(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(removeStreetAddressDetails);
  }
  if (!isRecord(value)) return value;

  const sanitized: JsonRecord = {};
  for (const [key, field] of Object.entries(value)) {
    if (isSensitiveIdentityKey(key)) continue;
    if (isAddressDetailKey(key)) {
      if (isRecord(field)) {
        const safeLocation = safeAddressLocation(field);
        if (Object.keys(safeLocation).length > 0) sanitized[key] = safeLocation;
      }
      continue;
    }
    sanitized[key] = removeStreetAddressDetails(field);
  }
  return sanitized;
}

export function sanitizeAgentDossierProfileData(profileData: unknown): JsonRecord {
  const data = isRecord(profileData) ? profileData : {};
  const sanitized = removeStreetAddressDetails(data) as JsonRecord;
  const personal = isRecord(data.personal) ? data.personal : {};

  return {
    ...sanitized,
    personal: {
      full_name: personal.full_name,
      father_name: personal.father_name,
      gender: personal.gender,
      nationality: personal.nationality,
      marital_status: personal.marital_status,
      date_of_birth: personal.date_of_birth,
    },
    passport: {},
  };
}

export function filterAgentDossierDocuments(documents: readonly JsonRecord[]): JsonRecord[] {
  return documents.filter((document) => !sensitiveDocumentTypes.has(String(document.document_type)));
}
