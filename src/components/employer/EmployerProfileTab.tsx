import { useState, useId } from 'react';
import { CheckCircle2, AlertCircle, Save } from 'lucide-react';
import type { EmployerMeData, EmployerOrganization } from './employerTypes';
import { apiSend } from '../../lib/api';

type EmployerProfileTabProps = {
  employerData: EmployerMeData;
  onProfileUpdated: (updated: EmployerOrganization) => void;
};

export default function EmployerProfileTab({
  employerData,
  onProfileUpdated,
}: EmployerProfileTabProps) {
  const profile = employerData.profile;

  // Form IDs for accessibility
  const orgNameId = useId();
  const employerTypeId = useId();
  const repNameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const countryId = useId();
  const cityId = useId();
  const websiteId = useId();
  const industryId = useId();
  const descriptionId = useId();

  const [organizationName, setOrganizationName] = useState(profile.organization_name || '');
  const [employerType, setEmployerType] = useState(profile.employer_type || 'Company');
  const [representativeName, setRepresentativeName] = useState(profile.representative_name || '');
  const [contactEmail, setContactEmail] = useState(profile.contact_email || employerData.email || '');
  const [contactPhone, setContactPhone] = useState(profile.contact_phone || '');
  const [country, setCountry] = useState(profile.country || '');
  const [city, setCity] = useState(profile.city || '');
  const [website, setWebsite] = useState(profile.website || '');
  const [industry, setIndustry] = useState(profile.industry || '');
  const [description, setDescription] = useState(profile.description || '');

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!organizationName.trim() || !representativeName.trim() || !contactEmail.trim()) {
      setSaveError('Company Name, Representative Name, and Contact Email are required.');
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    const payload = {
      organization_name: organizationName.trim(),
      employer_type: employerType,
      representative_name: representativeName.trim(),
      contact_email: contactEmail.trim(),
      contact_phone: contactPhone.trim(),
      country: country.trim(),
      city: city.trim(),
      website: website.trim() || undefined,
      industry: industry.trim() || undefined,
      description: description.trim() || undefined,
    };

    try {
      const updated = await apiSend<EmployerOrganization>('/employer/profile', 'PUT', payload);
      onProfileUpdated(updated);
      setSaveSuccess('Organization profile successfully updated.');
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Could not save organization profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#17211B]">Organization Profile &amp; Settings</h2>
        <p className="text-xs text-[#526057]">
          Manage your verified employer identity, headquarters, and representative contact information.
        </p>
      </div>

      <div className="bg-white border border-[#DCE5DA] rounded-2xl p-6 shadow-sm space-y-5">
        {saveSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {saveError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Company Name & Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={orgNameId} className="block text-xs font-bold text-[#17211B] mb-1">
              Organization / Company Name <span className="text-rose-500">*</span>:
            </label>
            <input
              id={orgNameId}
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder="e.g. Gulf Energy Contractors"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>

          <div>
            <label htmlFor={employerTypeId} className="block text-xs font-bold text-[#17211B] mb-1">
              Employer Type <span className="text-rose-500">*</span>:
            </label>
            <select
              id={employerTypeId}
              value={employerType}
              onChange={(e) => setEmployerType(e.target.value as typeof employerType)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            >
              <option value="Company">Company / Corporate</option>
              <option value="Individual">Individual / Private Employer</option>
              <option value="Enterprise">Enterprise / Group</option>
              <option value="Government">Government / Public Agency</option>
            </select>
          </div>
        </div>

        {/* Representative & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={repNameId} className="block text-xs font-bold text-[#17211B] mb-1">
              Representative / Contact Person <span className="text-rose-500">*</span>:
            </label>
            <input
              id={repNameId}
              type="text"
              value={representativeName}
              onChange={(e) => setRepresentativeName(e.target.value)}
              placeholder="e.g. Director of HR"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>

          <div>
            <label htmlFor={emailId} className="block text-xs font-bold text-[#17211B] mb-1">
              Contact Email <span className="text-rose-500">*</span>:
            </label>
            <input
              id={emailId}
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="recruitment@company.com"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>
        </div>

        {/* Phone & Website */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={phoneId} className="block text-xs font-bold text-[#17211B] mb-1">
              Contact Phone / WhatsApp:
            </label>
            <input
              id={phoneId}
              type="text"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+966 50 123 4567"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>

          <div>
            <label htmlFor={websiteId} className="block text-xs font-bold text-[#17211B] mb-1">
              Website URL:
            </label>
            <input
              id={websiteId}
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://company.com"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>
        </div>

        {/* Location & Industry */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor={countryId} className="block text-xs font-bold text-[#17211B] mb-1">Country:</label>
            <input
              id={countryId}
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g. Saudi Arabia"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>

          <div>
            <label htmlFor={cityId} className="block text-xs font-bold text-[#17211B] mb-1">City:</label>
            <input
              id={cityId}
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Dammam"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>

          <div>
            <label htmlFor={industryId} className="block text-xs font-bold text-[#17211B] mb-1">Industry:</label>
            <input
              id={industryId}
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Energy / Construction"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor={descriptionId} className="block text-xs font-bold text-[#17211B] mb-1">Company Overview / Description:</label>
          <textarea
            id={descriptionId}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of your business activities, projects, and workforce requirements..."
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] resize-none"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
          >
            <Save size={14} /> {isSaving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
}
