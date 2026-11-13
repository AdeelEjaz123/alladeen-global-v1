import React, { useState } from 'react';
import { apiPut } from '../../lib/api';
import type { InstitutionOrganization } from './institutionTypes';
import {
  Building2,
  Globe,
  Mail,
  Phone,
  User,
  MapPin,
  FileBadge,
  Save,
  Loader2,
  CheckCircle,
  AlertCircle,
  ExternalLink
} from 'lucide-react';

interface InstitutionProfileTabProps {
  initialProfile: InstitutionOrganization;
  onProfileUpdated: (updated: InstitutionOrganization) => void;
}

export const InstitutionProfileTab: React.FC<InstitutionProfileTabProps> = ({
  initialProfile,
  onProfileUpdated,
}) => {
  const [formData, setFormData] = useState<InstitutionOrganization>({ ...initialProfile });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleChange = (field: keyof InstitutionOrganization, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        institution_name: formData.institution_name,
        institution_type: formData.institution_type,
        registration_number: formData.registration_number || null,
        description: formData.description || null,
        website: formData.website || null,
        country: formData.country,
        city: formData.city,
        address: formData.address || null,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        contact_person: formData.contact_person,
        logo_url: formData.logo_url || null,
      };

      const res = await apiPut<InstitutionOrganization>('/institution/profile', payload);
      setFeedback({ type: 'success', text: 'Institution profile saved successfully.' });
      onProfileUpdated(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update institution profile.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center overflow-hidden shrink-0">
              {formData.logo_url ? (
                <img
                  src={formData.logo_url}
                  alt={formData.institution_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-8 h-8 text-[#108A00]" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{formData.institution_name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {formData.institution_type || 'Training Institution'}
                </span>
                <span className="text-xs text-gray-500">
                  {formData.city}, {formData.country}
                </span>
              </div>
            </div>
          </div>

          {formData.website && (
            <a
              href={formData.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#108A00] hover:underline"
            >
              Visit Website
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {feedback && (
          <div
            className={`mt-6 p-4 rounded-xl text-sm flex items-center gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle className="w-5 h-5 shrink-0 text-[#108A00]" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Organization Details */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#108A00]" />
              Institution Identity
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Institution Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.institution_name}
                  onChange={(e) => handleChange('institution_name', e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Institution Type *
                </label>
                <select
                  value={formData.institution_type}
                  onChange={(e) => handleChange('institution_type', e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00] bg-white"
                >
                  <option value="Vocational Training Institute">Vocational Training Institute</option>
                  <option value="Technical College">Technical College</option>
                  <option value="Polytechnic Institute">Polytechnic Institute</option>
                  <option value="Language Academy">Language Academy</option>
                  <option value="Aviation & Maritime Academy">Aviation & Maritime Academy</option>
                  <option value="Healthcare & Nursing School">Healthcare & Nursing School</option>
                  <option value="Corporate Certification Center">Corporate Certification Center</option>
                  <option value="Other">Other Specialized Institution</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Registration / Accreditation Number
                </label>
                <div className="relative">
                  <FileBadge className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.registration_number || ''}
                    onChange={(e) => handleChange('registration_number', e.target.value)}
                    placeholder="e.g. NAVTTC-2024-REG-098"
                    className="w-full text-sm pl-9 pr-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Website URL
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="url"
                    value={formData.website || ''}
                    onChange={(e) => handleChange('website', e.target.value)}
                    placeholder="https://example-institute.edu"
                    className="w-full text-sm pl-9 pr-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Logo Image URL
                </label>
                <input
                  type="url"
                  value={formData.logo_url || ''}
                  onChange={(e) => handleChange('logo_url', e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Institution Description & Background
                </label>
                <textarea
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Tell learners about your facilities, certified faculty, and international placement track record..."
                  className="w-full text-sm p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                />
              </div>
            </div>
          </div>

          {/* Location & Contact Information */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#108A00]" />
              Campus & Contact Points
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Country *
                </label>
                <input
                  type="text"
                  required
                  value={formData.country}
                  onChange={(e) => handleChange('country', e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Physical Campus Address
                </label>
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Plot #, Block, Sector, Industrial Area..."
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Primary Contact Person *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={formData.contact_person}
                    onChange={(e) => handleChange('contact_person', e.target.value)}
                    placeholder="Director of Admissions / Principal"
                    className="w-full text-sm pl-9 pr-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Contact Phone *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    required
                    value={formData.contact_phone}
                    onChange={(e) => handleChange('contact_phone', e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full text-sm pl-9 pr-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Admissions / Official Contact Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={formData.contact_email}
                    onChange={(e) => handleChange('contact_email', e.target.value)}
                    placeholder="admissions@institute.edu"
                    className="w-full text-sm pl-9 pr-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#108A00] hover:bg-[#0d6e00] text-white font-semibold rounded-xl text-sm transition-colors disabled:opacity-50 shadow-sm"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
