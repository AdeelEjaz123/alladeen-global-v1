import { useState, useId } from 'react';
import {
  Briefcase,
  Search,
  MapPin,
  Clock,
  DollarSign,
  Send,
  CheckCircle2,
  AlertCircle,
  X,
  Users,
  ShieldCheck,
} from 'lucide-react';
import type { JobListing, LinkedCandidate } from './agentTypes';
import { apiSend } from '../../lib/api';

type AgentJobsTabProps = {
  jobs: JobListing[];
  candidates: LinkedCandidate[];
  preselectedCandidate: LinkedCandidate | null;
  isLoadingJobs: boolean;
  jobsError: string | null;
  onRetry: () => void;
  onApplicationSubmitted: () => void;
};

export default function AgentJobsTab({
  jobs,
  candidates,
  preselectedCandidate,
  isLoadingJobs,
  jobsError,
  onRetry,
  onApplicationSubmitted,
}: AgentJobsTabProps) {
  const selectCandidateId = useId();
  const agentNotesId = useId();
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [applyingJob, setApplyingJob] = useState<JobListing | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    preselectedCandidate?.candidate_id || ''
  );
  const [agentNotes, setAgentNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Filter jobs
  const filteredJobs = jobs.filter((j) => {
    if (locationFilter && !j.location.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchTitle = j.title.toLowerCase().includes(term);
      const matchCompany = j.company.toLowerCase().includes(term);
      const matchSkills = j.skills.some((s) => s.toLowerCase().includes(term));
      return matchTitle || matchCompany || matchSkills;
    }
    return true;
  });

  const openApplyModal = (job: JobListing) => {
    setApplyingJob(job);
    setSubmitError(null);
    setSubmitSuccess(null);
    if (preselectedCandidate) {
      setSelectedCandidateId(preselectedCandidate.candidate_id);
    } else if (candidates.length > 0 && !selectedCandidateId) {
      setSelectedCandidateId(candidates[0].candidate_id);
    }
  };

  const closeApplyModal = () => {
    setApplyingJob(null);
    setSubmitError(null);
    setSubmitSuccess(null);
    setAgentNotes('');
  };

  const handleSubmitApplication = async () => {
    if (!applyingJob) return;
    if (!selectedCandidateId) {
      setSubmitError('Select a linked candidate before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      await apiSend('/agent/applications', 'POST', {
        job_id: applyingJob.id,
        candidate_id: selectedCandidateId,
        agent_notes: agentNotes.trim() || undefined,
      });

      const candidateObj = candidates.find((c) => c.candidate_id === selectedCandidateId);
      setSubmitSuccess(
        `Application successfully submitted for ${candidateObj?.full_name || 'candidate'} for the position of "${applyingJob.title}".`
      );
      onApplicationSubmitted();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Could not submit application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17211B]">Job Search &amp; Candidate Submission</h2>
          <p className="text-xs text-[#526057]">
            Find verified career opportunities and submit applications on behalf of your linked Job Seekers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#526057]" />
            <input
              type="text"
              placeholder="Search by title or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] w-48 sm:w-60"
            />
          </div>

          <input
            type="text"
            placeholder="Location (e.g. Dubai, KSA)..."
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] w-40"
          />
        </div>
      </div>

      {/* Preselected Candidate Banner (if any) */}
      {preselectedCandidate && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-[#17211B]">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#108A00]" />
            <span>
              Applying on behalf of: <strong>{preselectedCandidate.full_name}</strong> (
              {preselectedCandidate.primary_occupation})
            </span>
          </div>
          <span className="text-[11px] text-[#526057]">Click "Submit Candidate" on any job below</span>
        </div>
      )}

      {/* Jobs Listing */}
      {isLoadingJobs ? (
        <div className="py-12 text-center text-xs text-[#526057]">Loading verified job postings...</div>
      ) : jobsError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span>{jobsError}</span>
          <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">Try again</button>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white border border-[#DCE5DA] rounded-2xl p-10 text-center shadow-sm">
          <Briefcase size={32} className="mx-auto text-[#526057]/40 mb-3" />
          <h3 className="text-sm font-bold text-[#17211B] mb-1">
            {jobs.length === 0 ? 'No published jobs are available right now.' : 'No job listings found'}
          </h3>
          <p className="text-xs text-[#526057]">
            {jobs.length === 0
              ? 'Check back soon for new opportunities.'
              : 'Try clearing your search query or location filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white border border-[#DCE5DA] rounded-2xl p-5 hover:border-[#108A00] transition-all shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#17211B]">{job.title}</h3>
                    <p className="text-xs font-semibold text-[#108A00]">{job.company}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EFF8EC] text-[#108A00] border border-[#108A00]/20">
                    {job.work_type}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-[#526057] mb-3">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={13} className="shrink-0 text-[#17211B]/40" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <DollarSign size={13} className="shrink-0 text-[#17211B]/40" />
                    <span className="font-medium text-[#17211B]">{job.compensation}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={13} className="shrink-0 text-[#17211B]/40" />
                    <span>Requires: {job.experience_required}</span>
                  </div>
                </div>

                <p className="text-xs text-[#526057] line-clamp-2 mb-3 leading-relaxed">{job.description}</p>

                {/* Skills tags */}
                {job.skills && job.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {job.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-[#F8FAF7] border border-[#DCE5DA] text-[10px] text-[#526057]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#DCE5DA]/60 flex items-center justify-between">
                <span className="text-[11px] text-[#526057]">
                  Posted {new Date(job.created_at).toLocaleDateString()}
                </span>

                <button
                  type="button"
                  onClick={() => openApplyModal(job)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-semibold transition-all shadow-xs"
                >
                  <Send size={12} /> Submit Candidate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBMISSION MODAL */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-2xl w-full max-w-lg flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#DCE5DA] flex items-center justify-between bg-[#F8FAF7]">
              <div>
                <h3 className="text-base font-bold text-[#17211B]">Submit Candidate Application</h3>
                <p className="text-xs text-[#526057]">
                  {applyingJob.title} &bull; {applyingJob.company}
                </p>
              </div>
              <button
                type="button"
                onClick={closeApplyModal}
                className="w-8 h-8 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs text-[#17211B]">
              {submitSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 size={18} className="text-emerald-600" /> Application Submitted!
                  </div>
                  <p className="text-xs leading-relaxed">{submitSuccess}</p>
                </div>
              ) : (
                <>
                  {submitError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
                      <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Candidate Selector */}
                  <div>
                    <label htmlFor={selectCandidateId} className="block text-xs font-bold text-[#17211B] mb-1">
                      Select Linked Candidate:
                    </label>
                    {candidates.length === 0 ? (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                        You do not have any linked candidates yet. Candidates must join using your Agent referral code
                        before you can apply on their behalf.
                      </div>
                    ) : (
                      <select
                        id={selectCandidateId}
                        value={selectedCandidateId}
                        onChange={(e) => setSelectedCandidateId(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                      >
                        <option value="">-- Choose Candidate --</option>
                        {candidates.map((c) => (
                          <option key={c.candidate_id} value={c.candidate_id}>
                            {c.full_name} ({c.primary_occupation}){' '}
                            {c.profile_status === 'approved' ? '✓ Verified' : ''}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Agent Notes */}
                  <div>
                    <label htmlFor={agentNotesId} className="block text-xs font-bold text-[#17211B] mb-1">
                      Agent Recommendation Notes (Optional):
                    </label>
                    <textarea
                      id={agentNotesId}
                      value={agentNotes}
                      onChange={(e) => setAgentNotes(e.target.value)}
                      rows={3}
                      placeholder="Add brief notes regarding why this candidate is a strong fit for this position..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] resize-none"
                    />
                  </div>

                  {/* Policy reminder */}
                  <div className="p-3 bg-[#EFF8EC] border border-[#108A00]/20 rounded-xl text-[11px] text-[#526057] space-y-1">
                    <div className="font-semibold text-[#108A00] flex items-center gap-1">
                      <ShieldCheck size={14} /> Agent Submission Audit Record
                    </div>
                    <div>
                      Submitting this application registers your Agent account as the submitter. Duplicate submissions
                      for the same candidate and job posting are automatically prevented.
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#DCE5DA] bg-[#F8FAF7] flex items-center justify-between">
              <button
                type="button"
                onClick={closeApplyModal}
                className="px-4 py-2 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-gray-50 transition-colors"
              >
                {submitSuccess ? 'Close' : 'Cancel'}
              </button>

              {!submitSuccess && (
                <button
                  type="button"
                  disabled={isSubmitting || !selectedCandidateId || candidates.length === 0}
                  onClick={handleSubmitApplication}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold transition-all shadow-xs"
                >
                  <Send size={13} /> {isSubmitting ? 'Submitting...' : 'Confirm Submission'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
