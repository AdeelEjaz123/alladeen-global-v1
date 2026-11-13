import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ShieldCheck,
  FileText,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Award,
} from 'lucide-react';
import type { AdminProfile } from './adminTypes';

type AdminCandidatesTabProps = {
  profiles: AdminProfile[];
  isLoading: boolean;
  onInspectCandidate: (profile: AdminProfile) => void;
  onOpenProfileDecision: (profile: AdminProfile) => void;
  onRefresh: () => void;
};

export default function AdminCandidatesTab({
  profiles,
  isLoading,
  onInspectCandidate,
  onOpenProfileDecision,
  onRefresh: _onRefresh,
}: AdminCandidatesTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (statusFilter !== 'all' && p.review_status !== statusFilter) return false;
      if (search.trim()) {
        const query = search.toLowerCase();
        const personal = (p.profile_data?.personal as Record<string, string> | undefined) ?? {};
        const contact = (p.profile_data?.contact as Record<string, string> | undefined) ?? {};
        const name = personal.full_name?.toLowerCase() ?? '';
        const email = contact.email?.toLowerCase() ?? '';
        const nationalId = personal.national_id?.toLowerCase() ?? '';
        const userId = p.user_id.toLowerCase();
        return name.includes(query) || email.includes(query) || nationalId.includes(query) || userId.includes(query);
      }
      return true;
    });
  }, [profiles, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredProfiles.length / itemsPerPage));
  const paginatedProfiles = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProfiles.slice(start, start + itemsPerPage);
  }, [filteredProfiles, currentPage]);

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="bg-white rounded-2xl border border-[#DCE5DA] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526057]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by candidate name, email, CNIC / National ID, or User ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] text-sm text-[#17211B] placeholder:text-[#526057] focus:outline-none focus:border-[#108A00] focus:bg-white transition-colors"
          />
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E8EEE6] text-xs">
          <span className="text-[#526057] font-medium mr-1 flex items-center gap-1">
            <Filter size={13} /> Status:
          </span>
          {[
            { id: 'all', label: 'All Candidates', count: profiles.length },
            { id: 'pending_review', label: 'Pending Review', count: profiles.filter((p) => p.review_status === 'pending_review').length },
            { id: 'corrections_requested', label: 'Corrections Requested', count: profiles.filter((p) => p.review_status === 'corrections_requested').length },
            { id: 'approved', label: 'Verified Talent', count: profiles.filter((p) => p.review_status === 'approved').length },
            { id: 'draft', label: 'Draft', count: profiles.filter((p) => p.review_status === 'draft').length },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => {
                setStatusFilter(pill.id);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors ${
                statusFilter === pill.id
                  ? 'bg-[#108A00] text-white shadow-xs'
                  : 'bg-slate-100 text-[#526057] hover:bg-slate-200'
              }`}
            >
              {pill.label} ({pill.count})
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="py-16 text-center">
          <LoaderCircle size={32} className="animate-spin text-[#108A00] mx-auto mb-3" />
          <p className="text-sm text-[#526057]">Loading candidate profiles...</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && paginatedProfiles.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#DCE5DA] p-12 text-center">
          <UserCheck size={42} className="text-[#526057] mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-[#17211B] mb-1">No candidate records found</h3>
          <p className="text-xs text-[#526057] max-w-sm mx-auto mb-4">
            {search || statusFilter !== 'all'
              ? 'No candidate profiles match your search or status filter.'
              : 'There are currently no candidates in the review queue.'}
          </p>
          {(search || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
              className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00]"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Candidates List */}
      {!isLoading && paginatedProfiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#526057] px-1">
            <span>
              Showing {filteredProfiles.length} candidate{filteredProfiles.length === 1 ? '' : 's'}
            </span>
            <span>
              Page {currentPage} of {totalPages}
            </span>
          </div>

          <div className="space-y-3">
            {paginatedProfiles.map((candidate) => {
              const personal = (candidate.profile_data?.personal as Record<string, string> | undefined) ?? {};
              const contact = (candidate.profile_data?.contact as Record<string, string> | undefined) ?? {};
              const professional = (candidate.profile_data?.professional as Record<string, string> | undefined) ?? {};

              const name = personal.full_name || 'Unnamed candidate';
              const email = contact.email || 'No email provided';
              const phone = contact.primary_phone || 'No phone';
              const nationalId = personal.national_id || 'Not entered';
              const occupation = professional.primary_occupation || 'Job Seeker';

              const isVerified = candidate.review_status === 'approved';
              const isCorrections = candidate.review_status === 'corrections_requested';
              const isPending = candidate.review_status === 'pending_review';

              const approvedRequiredDocs = candidate.approved_required_docs ?? 0;
              const hasAllRequiredDocs = approvedRequiredDocs >= 4;

              return (
                <div
                  key={candidate.user_id}
                  className="bg-white rounded-2xl border border-[#DCE5DA] p-5 shadow-xs hover:border-[#108A00]/50 transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                >
                  {/* Candidate Primary Info */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#17211B] tracking-tight truncate">
                        {name}
                      </h3>

                      {isVerified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EFF8EC] text-[#24551C] border border-[#DCE5DA]">
                          <Award size={13} className="text-[#108A00]" />
                          Verified Talent
                        </span>
                      )}

                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          isVerified
                            ? 'bg-[#EFF8EC] text-[#24551C]'
                            : isCorrections
                            ? 'bg-amber-100 text-amber-900'
                            : isPending
                            ? 'bg-blue-50 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isVerified
                          ? 'Approved & Verified'
                          : isCorrections
                          ? 'Changes Requested'
                          : isPending
                          ? 'Pending Review'
                          : 'Draft Profile'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526057]">
                      <span>{occupation}</span>
                      <span>•</span>
                      <span>CNIC: {nationalId}</span>
                      <span>•</span>
                      <span>{email}</span>
                      <span>•</span>
                      <span>{phone}</span>
                    </div>

                    {candidate.review_note && (
                      <div className="mt-2 p-2 rounded-xl bg-amber-50 text-amber-900 text-xs border border-amber-200/80">
                        <strong className="text-amber-800 font-semibold">Note: </strong>
                        {candidate.review_note}
                      </div>
                    )}
                  </div>

                  {/* Document & Verification Status Indicators */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:gap-6 shrink-0 w-full lg:w-auto pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E8EEE6]">
                    <div className="text-left sm:text-right space-y-1">
                      <div className="text-xs text-[#526057] font-medium">
                        Required Documents (4 mandatory)
                      </div>
                      <div className="flex items-center gap-1.5 justify-start sm:justify-end">
                        <span
                          className={`font-semibold text-xs px-2 py-0.5 rounded-md ${
                            hasAllRequiredDocs
                              ? 'bg-[#EFF8EC] text-[#24551C]'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {approvedRequiredDocs} of 4 Approved
                        </span>
                      </div>
                      {!hasAllRequiredDocs && (
                        <p className="text-[10px] text-amber-800">
                          Photo, CV, and CNIC Front/Back required for verification
                        </p>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => onInspectCandidate(candidate)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-[#EFF8EC] hover:border-[#108A00] transition-colors"
                      >
                        <FileText size={13} />
                        View Full Profile
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenProfileDecision(candidate)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] text-xs font-semibold text-white hover:bg-[#0B6B00] transition-colors shadow-xs"
                      >
                        <ShieldCheck size={13} />
                        Review / Verify
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-xl border border-[#DCE5DA] bg-white text-[#17211B] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFF8EC] transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-medium text-[#17211B]">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-xl border border-[#DCE5DA] bg-white text-[#17211B] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFF8EC] transition-colors"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
