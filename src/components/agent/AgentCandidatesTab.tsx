import { useState } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ChevronRight,
  X,
  Briefcase,
  FileText,
  MapPin,
  GraduationCap,
  Send,
} from 'lucide-react';
import type { CandidateDossier, LinkedCandidate } from './agentTypes';
import { apiGet } from '../../lib/api';

type AgentCandidatesTabProps = {
  candidates: LinkedCandidate[];
  isLoading: boolean;
  onRefresh: () => void;
  onSelectCandidateForJob: (candidate: LinkedCandidate) => void;
};

export default function AgentCandidatesTab({
  candidates,
  isLoading,
  onRefresh: _onRefresh,
  onSelectCandidateForJob,
}: AgentCandidatesTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending_review' | 'draft'>('all');
  const [selectedCandidate, setSelectedCandidate] = useState<LinkedCandidate | null>(null);
  const [candidateDossier, setCandidateDossier] = useState<CandidateDossier | null>(null);
  const [isLoadingDossier, setIsLoadingDossier] = useState(false);
  const [dossierError, setDossierError] = useState<string | null>(null);

  // Filter candidates
  const filteredCandidates = candidates.filter((c) => {
    if (statusFilter !== 'all' && c.profile_status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchName = c.full_name.toLowerCase().includes(term);
      const matchEmail = c.email.toLowerCase().includes(term);
      const matchOcc = c.primary_occupation.toLowerCase().includes(term);
      const matchCity = c.city.toLowerCase().includes(term);
      return matchName || matchEmail || matchOcc || matchCity;
    }
    return true;
  });

  const openCandidateModal = async (candidate: LinkedCandidate) => {
    setSelectedCandidate(candidate);
    setIsLoadingDossier(true);
    setDossierError(null);
    try {
      const dossier = await apiGet<CandidateDossier>(`/agent/candidates/${candidate.candidate_id}`);
      setCandidateDossier(dossier);
    } catch (err: unknown) {
      setDossierError(err instanceof Error ? err.message : 'Could not load candidate details.');
    } finally {
      setIsLoadingDossier(false);
    }
  };

  const closeCandidateModal = () => {
    setSelectedCandidate(null);
    setCandidateDossier(null);
    setDossierError(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17211B]">Linked Job Seekers</h2>
          <p className="text-xs text-[#526057]">
            Read-only talent profiles linked to your Agent account. Guide their progress and submit job applications.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#526057]" />
            <input
              type="text"
              placeholder="Search talent..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] w-48 sm:w-60"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="py-1.5 px-3 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
          >
            <option value="all">All Statuses</option>
            <option value="approved">Verified Talent</option>
            <option value="pending_review">Pending Review</option>
            <option value="draft">Draft Profile</option>
          </select>
        </div>
      </div>

      {/* Candidate List */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-[#526057]">Loading linked candidates...</div>
      ) : filteredCandidates.length === 0 ? (
        <div className="bg-white border border-[#DCE5DA] rounded-2xl p-10 text-center shadow-sm">
          <Users size={32} className="mx-auto text-[#526057]/40 mb-3" />
          <h3 className="text-sm font-bold text-[#17211B] mb-1">No linked candidates found</h3>
          <p className="text-xs text-[#526057] max-w-md mx-auto mb-4">
            {searchTerm || statusFilter !== 'all'
              ? 'No candidates match your search filter criteria. Try clearing the search or changing status filter.'
              : 'Share your Agent referral code with Job Seekers. When talent joins using your code, they appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCandidates.map((candidate) => {
            const isVerified = candidate.profile_status === 'approved';
            return (
              <div
                key={candidate.link_id}
                className="bg-white border border-[#DCE5DA] rounded-2xl p-5 hover:border-[#108A00] transition-all shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#17211B] flex items-center gap-1.5">
                        {candidate.full_name}
                        {isVerified && (
                          <span
                            title="Verified Talent Badge"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200"
                          >
                            <ShieldCheck size={11} className="text-[#108A00]" /> Verified
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-[#108A00] font-medium">{candidate.primary_occupation}</p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        isVerified
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : candidate.profile_status === 'pending_review'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-gray-100 text-[#526057] border border-gray-200'
                      }`}
                    >
                      {candidate.profile_status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#526057] mb-4">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={13} className="shrink-0 text-[#17211B]/40" />
                      <span>
                        {candidate.city ? `${candidate.city}, ` : ''}
                        {candidate.country || 'Location not specified'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Briefcase size={13} className="shrink-0 text-[#17211B]/40" />
                      <span>{candidate.experience_years} years experience</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock size={13} className="shrink-0 text-[#17211B]/40" />
                      <span>Linked {new Date(candidate.linked_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DCE5DA]/60 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openCandidateModal(candidate)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#17211B] hover:text-[#108A00] transition-colors"
                  >
                    View details <ChevronRight size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectCandidateForJob(candidate)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-semibold transition-all shadow-xs"
                  >
                    <Send size={12} /> Apply for Job
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* READ-ONLY CANDIDATE DOSSIER MODAL */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#DCE5DA] flex items-center justify-between bg-[#F8FAF7]">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-[#17211B]">{selectedCandidate.full_name}</h3>
                  {selectedCandidate.profile_status === 'approved' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <ShieldCheck size={12} /> Verified Talent
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#526057]">
                  Read-only candidate profile &bull; Linked on{' '}
                  {new Date(selectedCandidate.linked_at).toLocaleDateString()}
                </p>
              </div>

              <button
                type="button"
                onClick={closeCandidateModal}
                className="w-8 h-8 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-[#17211B]">
              {isLoadingDossier ? (
                <div className="py-12 text-center text-[#526057]">Loading candidate profile dossier...</div>
              ) : dossierError ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                  {dossierError}
                </div>
              ) : candidateDossier ? (
                <>
                  {/* Notice: Confidential Data Masked */}
                  <div className="p-3 rounded-xl bg-[#EFF8EC] border border-[#108A00]/20 text-[11px] text-[#17211B] flex items-center gap-2">
                    <ShieldCheck size={16} className="text-[#108A00] shrink-0" />
                    <span>
                      <strong>Identity Privacy:</strong> National ID (CNIC) numbers and passport copies are strictly
                      confidential and excluded from Agent views per platform compliance.
                    </span>
                  </div>

                  {/* 1. Professional Overview */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057] flex items-center gap-1.5">
                      <Briefcase size={14} className="text-[#108A00]" /> Professional Summary
                    </h4>
                    <div className="bg-[#F8FAF7] rounded-xl p-4 border border-[#DCE5DA]/70 grid grid-cols-2 gap-3">
                      <div>
                        <div className="text-[10px] text-[#526057] uppercase">Occupation</div>
                        <div className="font-semibold">{selectedCandidate.primary_occupation}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#526057] uppercase">Experience</div>
                        <div className="font-semibold">{selectedCandidate.experience_years} Years</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#526057] uppercase">Location</div>
                        <div className="font-semibold">
                          {selectedCandidate.city ? `${selectedCandidate.city}, ` : ''}
                          {selectedCandidate.country}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#526057] uppercase">Profile Verification</div>
                        <div className="font-semibold capitalize">
                          {candidateDossier.profile.review_status.replace(/_/g, ' ')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Skills */}
                  {Array.isArray(candidateDossier.profile.profile_data?.skills) &&
                    candidateDossier.profile.profile_data.skills.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057] flex items-center gap-1.5">
                          <CheckCircle2 size={14} className="text-[#108A00]" /> Candidate Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {candidateDossier.profile.profile_data.skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-[#EFF8EC] border border-[#DCE5DA] text-xs font-medium text-[#17211B]"
                            >
                              {String(skill.proficiency ?? 'Skilled')} &bull; {String(skill.years_experience ?? 0)} yrs
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* 3. Education & Certifications */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057] flex items-center gap-1.5">
                      <GraduationCap size={14} className="text-[#108A00]" /> Qualifications
                    </h4>
                    <div className="bg-[#F8FAF7] rounded-xl p-4 border border-[#DCE5DA]/70 space-y-2 text-xs">
                      {Array.isArray(candidateDossier.profile.profile_data?.education) &&
                      candidateDossier.profile.profile_data.education.length > 0 ? (
                        candidateDossier.profile.profile_data.education.map((edu, idx) => (
                          <div key={idx} className="pb-2 border-b border-[#DCE5DA]/50 last:border-0 last:pb-0">
                            <div className="font-semibold">{String(edu.qualification ?? 'Degree')}</div>
                            <div className="text-[#526057] text-[11px]">{String(edu.institution ?? '')}</div>
                          </div>
                        ))
                      ) : (
                        <div className="text-[#526057]">No formal education records listed.</div>
                      )}
                    </div>
                  </div>

                  {/* 4. Non-Sensitive Verified Documents */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057] flex items-center gap-1.5">
                      <FileText size={14} className="text-[#108A00]" /> Candidate Documents (Vetted Non-Identity)
                    </h4>
                    {candidateDossier.documents.length === 0 ? (
                      <div className="text-xs text-[#526057] italic">No non-sensitive documents uploaded.</div>
                    ) : (
                      <div className="divide-y divide-[#DCE5DA]/60 border border-[#DCE5DA] rounded-xl overflow-hidden">
                        {candidateDossier.documents.map((doc) => (
                          <div key={doc.id} className="p-3 flex items-center justify-between bg-white text-xs">
                            <div className="flex items-center gap-2">
                              <FileText size={15} className="text-[#108A00]" />
                              <div>
                                <div className="font-medium text-[#17211B]">{doc.file_name}</div>
                                <div className="text-[10px] text-[#526057] uppercase">
                                  {doc.document_type.replace(/_/g, ' ')}
                                </div>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {doc.review_status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 5. Past Applications Submitted by This Agent */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057] flex items-center gap-1.5">
                      <Clock size={14} className="text-[#108A00]" /> Applications Submitted for this Candidate
                    </h4>
                    {candidateDossier.applications.length === 0 ? (
                      <div className="text-xs text-[#526057] italic">
                        No applications submitted for this candidate yet.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {candidateDossier.applications.map((app) => (
                          <div
                            key={app.id}
                            className="p-3 rounded-xl bg-white border border-[#DCE5DA] flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="font-semibold text-[#17211B]">{app.job_title}</div>
                              <div className="text-[#526057] text-[11px]">{app.job_company}</div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                              {app.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#DCE5DA] bg-[#F8FAF7] flex items-center justify-between">
              <button
                type="button"
                onClick={closeCandidateModal}
                className="px-4 py-2 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-gray-50 transition-colors"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  closeCandidateModal();
                  onSelectCandidateForJob(selectedCandidate);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-semibold transition-all shadow-xs"
              >
                <Send size={13} /> Apply for Job on Behalf
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
