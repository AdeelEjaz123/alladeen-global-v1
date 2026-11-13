import { useState } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  FileText,
  ShieldCheck,
  Star,
  ChevronRight,
  Download,
  X,
} from 'lucide-react';
import type {
  EmployerApplicantRecord,
  EmployerCandidateDossier,
  EmployerJob,
} from './employerTypes';
import { apiGet, apiSend } from '../../lib/api';
import { supabase } from '../../lib/supabase';

type EmployerApplicantsTabProps = {
  applicants: EmployerApplicantRecord[];
  jobs: EmployerJob[];
  selectedJobIdFilter: string | null;
  isLoading: boolean;
  onRefresh: () => void;
};

export default function EmployerApplicantsTab({
  applicants,
  jobs,
  selectedJobIdFilter,
  isLoading,
  onRefresh,
}: EmployerApplicantsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'under_review' | 'shortlisted' | 'interview_scheduled' | 'offered' | 'hired' | 'rejected'>('all');
  const [jobFilter, setJobFilter] = useState<string>(selectedJobIdFilter || 'all');

  const [activeDossierApplicant, setActiveDossierApplicant] = useState<EmployerApplicantRecord | null>(null);
  const [dossier, setDossier] = useState<EmployerCandidateDossier | null>(null);
  const [isLoadingDossier, setIsLoadingDossier] = useState(false);
  const [dossierError, setDossierError] = useState<string | null>(null);

  // Review Form inside modal
  const [newStatus, setNewStatus] = useState<string>('under_review');
  const [employerNotes, setEmployerNotes] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);

  // Filter applicants
  const filteredApplicants = applicants.filter((app) => {
    if (jobFilter !== 'all' && app.job_id !== jobFilter) return false;
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchName = app.candidate_name.toLowerCase().includes(term);
      const matchOcc = app.candidate_occupation.toLowerCase().includes(term);
      const matchJob = app.job_title.toLowerCase().includes(term);
      const matchCity = app.candidate_city.toLowerCase().includes(term);
      return matchName || matchOcc || matchJob || matchCity;
    }
    return true;
  });

  const openDossier = async (applicant: EmployerApplicantRecord) => {
    setActiveDossierApplicant(applicant);
    setIsLoadingDossier(true);
    setDossierError(null);
    setUpdateSuccess(null);
    setNewStatus(applicant.status === 'submitted' ? 'under_review' : applicant.status);
    setEmployerNotes(applicant.employer_notes || '');
    setRating(applicant.employer_rating);

    try {
      const res = await apiGet<EmployerCandidateDossier>(
        `/employer/applications/${applicant.application_id}`
      );
      setDossier(res);
    } catch (err: unknown) {
      setDossierError(err instanceof Error ? err.message : 'Could not load candidate application dossier.');
    } finally {
      setIsLoadingDossier(false);
    }
  };

  const closeDossier = () => {
    setActiveDossierApplicant(null);
    setDossier(null);
    setDossierError(null);
    setUpdateSuccess(null);
  };

  const handleUpdateApplicationStatus = async () => {
    if (!activeDossierApplicant) return;

    setIsUpdatingStatus(true);
    setUpdateSuccess(null);

    try {
      await apiSend(
        `/employer/applications/${activeDossierApplicant.application_id}/review`,
        'POST',
        {
          status: newStatus,
          employer_notes: employerNotes.trim() || undefined,
          employer_rating: rating || undefined,
        }
      );
      setUpdateSuccess(`Application status successfully updated to "${newStatus.replace(/_/g, ' ')}".`);
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update application status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDownloadCV = async (applicationId: string, candidateName: string) => {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error('Sign in to continue.');

      const response = await fetch(`/api/employer/applications/${applicationId}/cv`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error('Candidate CV is not available or could not be loaded.');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${candidateName.replace(/\s+/g, '_')}_CV.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to download CV.');
    }
  };

  const getStatusBadge = (status: EmployerApplicantRecord['status']) => {
    switch (status) {
      case 'hired':
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={12} /> Hired / Placed
          </span>
        );
      case 'offered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
            Offer Extended
          </span>
        );
      case 'interview_scheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <Calendar size={12} /> Interviewing
          </span>
        );
      case 'shortlisted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Star size={12} /> Shortlisted
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Clock size={12} /> Under Review
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle size={12} /> Not Selected
          </span>
        );
      case 'submitted':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={12} /> New Application
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17211B]">Candidate Applications</h2>
          <p className="text-xs text-[#526057]">
            Review, shortlist, interview, and hire candidates who applied to your organization's job vacancies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#526057]" />
            <input
              type="text"
              placeholder="Search candidate or job..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] w-44 sm:w-56"
            />
          </div>

          {/* Job Filter */}
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="py-1.5 px-3 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] max-w-44 truncate"
          >
            <option value="all">All Job Postings</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="py-1.5 px-3 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
          >
            <option value="all">All Stages</option>
            <option value="submitted">New Applications</option>
            <option value="under_review">Under Review</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interview_scheduled">Interviewing</option>
            <option value="offered">Offer Extended</option>
            <option value="hired">Hired / Placed</option>
            <option value="rejected">Not Selected</option>
          </select>
        </div>
      </div>

      {/* Applicants List */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-[#526057]">Loading applicants...</div>
      ) : filteredApplicants.length === 0 ? (
        <div className="bg-white border border-[#DCE5DA] rounded-2xl p-10 text-center shadow-sm">
          <Users size={32} className="mx-auto text-[#526057]/40 mb-3" />
          <h3 className="text-sm font-bold text-[#17211B] mb-1">No applicants match your criteria</h3>
          <p className="text-xs text-[#526057] max-w-md mx-auto">
            Try clearing your search query or changing your job and stage filters.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredApplicants.map((app) => (
            <div
              key={app.application_id}
              className="bg-white border border-[#DCE5DA] rounded-2xl p-5 hover:border-[#108A00] transition-all shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-[#17211B]">{app.candidate_name}</h3>
                  {getStatusBadge(app.status)}
                  {app.candidate_verification_status === 'approved' && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                      <ShieldCheck size={11} className="text-[#108A00]" /> Verified Talent
                    </span>
                  )}
                  {app.employer_rating && (
                    <span className="inline-flex items-center gap-0.5 text-xs text-amber-500 font-bold">
                      <Star size={12} fill="currentColor" /> {app.employer_rating}/5
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526057]">
                  <div className="text-[#108A00] font-semibold">{app.candidate_occupation}</div>
                  <div>
                    Applied for: <strong className="text-[#17211B]">{app.job_title}</strong>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={12} />
                    <span>
                      {app.candidate_city ? `${app.candidate_city}, ` : ''}
                      {app.candidate_country}
                    </span>
                  </div>
                  <div>Experience: {app.experience_years} Years</div>
                </div>

                {app.employer_notes && (
                  <div className="text-xs text-[#526057] italic">
                    Internal note: "{app.employer_notes}"
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                {app.cv_document_id && (
                  <button
                    type="button"
                    onClick={() => handleDownloadCV(app.application_id, app.candidate_name)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#DCE5DA] hover:bg-[#F8FAF7] text-xs font-semibold text-[#17211B] transition-colors"
                  >
                    <Download size={13} /> Download CV
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openDossier(app)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
                >
                  Review Candidate <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CANDIDATE DOSSIER & WORKFLOW MODAL */}
      {activeDossierApplicant && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#DCE5DA] flex items-center justify-between bg-[#F8FAF7]">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#17211B]">{activeDossierApplicant.candidate_name}</h3>
                  {activeDossierApplicant.candidate_verification_status === 'approved' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <ShieldCheck size={12} /> Verified Talent
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#526057]">
                  Applied for <strong>{activeDossierApplicant.job_title}</strong> on{' '}
                  {new Date(activeDossierApplicant.created_at).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDossier}
                className="w-8 h-8 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#17211B]">
              {isLoadingDossier ? (
                <div className="py-12 text-center text-[#526057]">Loading candidate application details...</div>
              ) : dossierError ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                  {dossierError}
                </div>
              ) : dossier ? (
                <>
                  {/* Privacy compliance notice */}
                  <div className="p-3 rounded-xl bg-[#EFF8EC] border border-[#108A00]/20 text-[11px] text-[#17211B] flex items-center gap-2">
                    <ShieldCheck size={16} className="text-[#108A00] shrink-0" />
                    <span>
                      <strong>Privacy Protected:</strong> National identity numbers (CNIC), passport data, and exact
                      home addresses remain private to protect candidates.
                    </span>
                  </div>

                  {/* 1. Candidate Overview Card */}
                  <div className="bg-[#F8FAF7] rounded-xl p-4 border border-[#DCE5DA] grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-[10px] text-[#526057] uppercase font-bold">Primary Occupation</div>
                      <div className="font-semibold">{activeDossierApplicant.candidate_occupation}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#526057] uppercase font-bold">Experience</div>
                      <div className="font-semibold">{activeDossierApplicant.experience_years} Years</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#526057] uppercase font-bold">Location (City, Country)</div>
                      <div className="font-semibold">
                        {activeDossierApplicant.candidate_city ? `${activeDossierApplicant.candidate_city}, ` : ''}
                        {activeDossierApplicant.candidate_country}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#526057] uppercase font-bold">Contact Email</div>
                      <div className="font-semibold">{activeDossierApplicant.candidate_email}</div>
                    </div>
                  </div>

                  {/* 2. Skills */}
                  {Array.isArray(dossier.profile.profile_data?.skills) &&
                    dossier.profile.profile_data.skills.length > 0 && (
                      <div>
                        <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057] mb-2">
                          Candidate Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {dossier.profile.profile_data.skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-[#EFF8EC] border border-[#DCE5DA] text-xs font-medium text-[#17211B]"
                            >
                              {String(skill.proficiency ?? 'Skilled')} &bull;{' '}
                              {String(skill.years_experience ?? 0)} yrs
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* 3. Resume / CV Attachment */}
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057] mb-2">
                      Verified Resume / CV
                    </h4>
                    {dossier.cvDocument ? (
                      <div className="p-3 bg-white rounded-xl border border-[#DCE5DA] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText size={18} className="text-[#108A00]" />
                          <div>
                            <div className="font-semibold">{dossier.cvDocument.file_name}</div>
                            <div className="text-[10px] text-[#526057]">
                              {(dossier.cvDocument.file_size / 1024).toFixed(1)} KB &bull; Verified Attachment
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleDownloadCV(
                              activeDossierApplicant.application_id,
                              activeDossierApplicant.candidate_name
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-semibold transition-all shadow-xs"
                        >
                          <Download size={13} /> Download CV
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-[#526057] italic">No CV document uploaded by this candidate.</div>
                    )}
                  </div>

                  {/* 4. HIRING PIPELINE & STATUS DECISION */}
                  <div className="p-4 bg-white rounded-xl border border-[#DCE5DA] space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#17211B] flex items-center gap-1.5">
                      <Star size={14} className="text-[#108A00]" /> Hiring Workflow Stage &amp; Review
                    </h4>

                    {updateSuccess && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                        {updateSuccess}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">Application Stage:</label>
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                        >
                          <option value="under_review">Under Review</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="interview_scheduled">Interview Scheduled</option>
                          <option value="offered">Offer Extended</option>
                          <option value="hired">Hired / Placed</option>
                          <option value="rejected">Not Selected</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Candidate Rating (1-5):</label>
                        <select
                          value={rating || ''}
                          onChange={(e) => setRating(e.target.value ? parseInt(e.target.value, 10) : null)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                        >
                          <option value="">No Rating</option>
                          <option value="5">★★★★★ Exceptional (5/5)</option>
                          <option value="4">★★★★☆ Strong Candidate (4/5)</option>
                          <option value="3">★★★☆☆ Good Candidate (3/5)</option>
                          <option value="2">★★☆☆☆ Fair / Mixed (2/5)</option>
                          <option value="1">★☆☆☆☆ Not Qualified (1/5)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1">Employer Private Notes:</label>
                      <textarea
                        rows={2}
                        value={employerNotes}
                        onChange={(e) => setEmployerNotes(e.target.value)}
                        placeholder="Internal hiring team notes regarding interview performance, compensation discussion, or feedback..."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] resize-none"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={handleUpdateApplicationStatus}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
                      >
                        {isUpdatingStatus ? 'Saving...' : 'Update Application Stage'}
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#DCE5DA] bg-[#F8FAF7] flex justify-end">
              <button
                type="button"
                onClick={closeDossier}
                className="px-4 py-2 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-gray-50 transition-colors"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
