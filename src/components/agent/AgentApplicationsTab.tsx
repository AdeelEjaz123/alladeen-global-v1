import { useState } from 'react';
import {
  FileCheck,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  Building2,
  MapPin,
  DollarSign,
  User,
  ShieldCheck,
} from 'lucide-react';
import type { AgentApplicationRecord } from './agentTypes';

type AgentApplicationsTabProps = {
  applications: AgentApplicationRecord[];
  isLoading: boolean;
  onRefresh: () => void;
};

export default function AgentApplicationsTab({
  applications,
  isLoading,
  onRefresh: _onRefresh,
}: AgentApplicationsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'under_review' | 'accepted' | 'rejected'>('all');

  const filteredApps = applications.filter((app) => {
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchCandidate = app.candidate_name.toLowerCase().includes(term);
      const matchTitle = app.job_title.toLowerCase().includes(term);
      const matchCompany = app.job_company.toLowerCase().includes(term);
      return matchCandidate || matchTitle || matchCompany;
    }
    return true;
  });

  const getStatusBadge = (status: AgentApplicationRecord['status']) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={13} /> Accepted / Placed
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock size={13} /> Under Review
          </span>
        );
      case 'interview_scheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <Calendar size={13} /> Interview Scheduled
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle size={13} /> Not Selected
          </span>
        );
      case 'withdrawn':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
            Withdrawn
          </span>
        );
      case 'submitted':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={13} /> Submitted
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17211B]">Application Tracking Pipeline</h2>
          <p className="text-xs text-[#526057]">
            Real-time status updates for all applications submitted by your Agent account on behalf of linked candidates.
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
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] w-48 sm:w-60"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="py-1.5 px-3 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
          >
            <option value="all">All Application Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="accepted">Accepted / Placed</option>
            <option value="rejected">Not Selected</option>
          </select>
        </div>
      </div>

      {/* Applications List */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-[#526057]">Loading candidate applications...</div>
      ) : filteredApps.length === 0 ? (
        <div className="bg-white border border-[#DCE5DA] rounded-2xl p-10 text-center shadow-sm">
          <FileCheck size={32} className="mx-auto text-[#526057]/40 mb-3" />
          <h3 className="text-sm font-bold text-[#17211B] mb-1">No applications found</h3>
          <p className="text-xs text-[#526057] max-w-md mx-auto">
            {searchTerm || statusFilter !== 'all'
              ? 'No applications match your selected filters. Try broadening your search.'
              : 'You have not submitted any applications for linked candidates yet. Go to the Job Search tab to apply.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-white border border-[#DCE5DA] rounded-2xl p-5 hover:border-[#108A00] transition-all shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#17211B]">{app.job_title}</h3>
                    {getStatusBadge(app.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526057]">
                    <div className="flex items-center gap-1">
                      <Building2 size={13} className="text-[#108A00]" />
                      <span className="font-semibold text-[#17211B]">{app.job_company}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={13} />
                      <span>{app.job_location}</span>
                    </div>
                    {app.job_compensation && (
                      <div className="flex items-center gap-1">
                        <DollarSign size={13} />
                        <span>{app.job_compensation}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Candidate badge */}
                <div className="bg-[#F8FAF7] border border-[#DCE5DA] rounded-xl p-3 shrink-0 min-w-56">
                  <div className="text-[10px] uppercase font-semibold text-[#526057] tracking-wider mb-0.5">
                    Candidate Info
                  </div>
                  <div className="flex items-center gap-1.5 font-bold text-xs text-[#17211B]">
                    <User size={13} className="text-[#108A00]" />
                    <span>{app.candidate_name}</span>
                    {app.candidate_review_status === 'approved' && (
                      <span title="Verified Talent">
                        <ShieldCheck size={13} className="text-[#108A00]" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#526057] mt-0.5">
                    Submitted on: {new Date(app.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Agent Notes (if any) */}
              {app.agent_notes && (
                <div className="mt-3 pt-3 border-t border-[#DCE5DA]/60 text-xs text-[#526057]">
                  <strong className="text-[#17211B]">Agent Submission Note:</strong> {app.agent_notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

