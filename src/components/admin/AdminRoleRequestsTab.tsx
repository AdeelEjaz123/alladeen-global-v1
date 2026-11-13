import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Users,
  Building2,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Eye,
} from 'lucide-react';
import type { AdminRoleRequest, RoleType } from './adminTypes';

const ROLE_INFO: Record<
  RoleType,
  { label: string; icon: typeof Users; color: string; bgColor: string }
> = {
  agent: {
    label: 'Agent',
    icon: Users,
    color: 'text-indigo-700',
    bgColor: 'bg-indigo-50 border-indigo-200',
  },
  employer: {
    label: 'Employer / Job Provider',
    icon: Building2,
    color: 'text-blue-700',
    bgColor: 'bg-blue-50 border-blue-200',
  },
  training_institution: {
    label: 'Training Institution',
    icon: GraduationCap,
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50 border-emerald-200',
  },
};

type AdminRoleRequestsTabProps = {
  roleRequests: AdminRoleRequest[];
  isLoading: boolean;
  onInspectRequest: (request: AdminRoleRequest) => void;
  onOpenDecision: (request: AdminRoleRequest) => void;
  onRefresh: () => void;
};

export default function AdminRoleRequestsTab({
  roleRequests,
  isLoading,
  onInspectRequest,
  onOpenDecision,
  onRefresh: _onRefresh,
}: AdminRoleRequestsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredRequests = useMemo(() => {
    return roleRequests.filter((req) => {
      if (statusFilter !== 'all' && req.status !== statusFilter) return false;
      if (roleFilter !== 'all' && req.role_type !== roleFilter) return false;
      if (search.trim()) {
        const query = search.toLowerCase();
        const applicant = req.applicant_id.toLowerCase();
        const dataStr = JSON.stringify(req.form_data).toLowerCase();
        return applicant.includes(query) || dataStr.includes(query);
      }
      return true;
    });
  }, [roleRequests, statusFilter, roleFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / itemsPerPage));
  const paginatedRequests = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRequests.slice(start, start + itemsPerPage);
  }, [filteredRequests, currentPage]);

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border border-[#DCE5DA] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526057]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by organization name, representative, email, or applicant ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] text-sm text-[#17211B] placeholder:text-[#526057] focus:outline-none focus:border-[#108A00] focus:bg-white transition-colors"
            />
          </div>

          <div className="sm:w-60">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by role type"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] text-sm text-[#17211B] focus:outline-none focus:border-[#108A00] focus:bg-white transition-colors"
            >
              <option value="all">All Role Types</option>
              <option value="agent">Agent</option>
              <option value="employer">Employer / Job Provider</option>
              <option value="training_institution">Training Institution</option>
            </select>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E8EEE6] text-xs">
          <span className="text-[#526057] font-medium mr-1 flex items-center gap-1">
            <Filter size={13} /> Status:
          </span>
          {[
            { id: 'all', label: 'All Requests', count: roleRequests.length },
            { id: 'submitted', label: 'Submitted / Pending', count: roleRequests.filter((r) => r.status === 'submitted').length },
            { id: 'under_review', label: 'Under Review', count: roleRequests.filter((r) => r.status === 'under_review').length },
            { id: 'resubmission_required', label: 'Resubmission Requested', count: roleRequests.filter((r) => r.status === 'resubmission_required').length },
            { id: 'approved', label: 'Approved Roles', count: roleRequests.filter((r) => r.status === 'approved').length },
            { id: 'rejected', label: 'Rejected', count: roleRequests.filter((r) => r.status === 'rejected').length },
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

      {/* Loading */}
      {isLoading && (
        <div className="py-16 text-center">
          <LoaderCircle size={32} className="animate-spin text-[#108A00] mx-auto mb-3" />
          <p className="text-sm text-[#526057]">Loading role applications...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && paginatedRequests.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#DCE5DA] p-12 text-center">
          <Users size={42} className="text-[#526057] mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-[#17211B] mb-1">No role applications found</h3>
          <p className="text-xs text-[#526057] max-w-sm mx-auto mb-4">
            {search || statusFilter !== 'all' || roleFilter !== 'all'
              ? 'No applications match your selected filters. Try broadening your criteria.'
              : 'There are currently no additional role applications submitted.'}
          </p>
          {(search || statusFilter !== 'all' || roleFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setRoleFilter('all');
              }}
              className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00]"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Requests Grid */}
      {!isLoading && paginatedRequests.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#526057] px-1">
            <span>
              Showing {filteredRequests.length} application{filteredRequests.length === 1 ? '' : 's'}
            </span>
            <span>
              Page {currentPage} of {totalPages}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginatedRequests.map((req) => {
              const roleMeta = ROLE_INFO[req.role_type] ?? ROLE_INFO.agent;
              const Icon = roleMeta.icon;
              const isApproved = req.status === 'approved';
              const isRejected = req.status === 'rejected';
              const isResubmission = req.status === 'resubmission_required';

              const orgOrName =
                req.form_data.organization_name
                || req.form_data.institution_name
                || req.form_data.full_name
                || 'Applicant';

              const contactEmail = req.form_data.contact_email || req.form_data.email || '';
              const contactPhone = req.form_data.contact_phone || req.form_data.phone || '';
              const location = [req.form_data.city, req.form_data.country].filter(Boolean).join(', ')
                || [req.form_data.current_city, req.form_data.current_country].filter(Boolean).join(', ');

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl border border-[#DCE5DA] p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    {/* Header: Role Badge & Status */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${roleMeta.bgColor} ${roleMeta.color}`}
                      >
                        <Icon size={14} />
                        {roleMeta.label}
                      </span>

                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          isApproved
                            ? 'bg-[#EFF8EC] text-[#24551C]'
                            : isRejected
                            ? 'bg-rose-100 text-rose-800'
                            : isResubmission
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-blue-50 text-blue-800'
                        }`}
                      >
                        {isApproved
                          ? 'Approved'
                          : isRejected
                          ? 'Rejected'
                          : isResubmission
                          ? 'Resubmission Required'
                          : 'Under Review'}
                      </span>
                    </div>

                    {/* Applicant & Organization info */}
                    <div className="mb-3 space-y-1">
                      <h3 className="text-base font-bold text-[#17211B] tracking-tight">
                        {orgOrName}
                      </h3>
                      {location && <p className="text-xs text-[#526057]">{location}</p>}
                    </div>

                    <div className="p-3 rounded-xl bg-[#F8FAF7] border border-[#E8EEE6] text-xs space-y-1 text-[#526057] mb-3">
                      {contactEmail && (
                        <p className="truncate">
                          <strong>Email:</strong> {contactEmail}
                        </p>
                      )}
                      {contactPhone && (
                        <p className="truncate">
                          <strong>Phone:</strong> {contactPhone}
                        </p>
                      )}
                      <p className="text-[11px] font-mono text-[#526057] truncate">
                        Applicant ID: {req.applicant_id}
                      </p>
                    </div>

                    {/* Review Reason / Note */}
                    {req.review_reason && (
                      <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-950 text-xs mb-3">
                        <p className="font-semibold text-[10px] text-amber-800 uppercase tracking-wider mb-0.5">
                          Decision Reason:
                        </p>
                        <p className="text-xs leading-relaxed">{req.review_reason}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-[#E8EEE6] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectRequest(req)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-[#EFF8EC] hover:border-[#108A00] transition-colors"
                    >
                      <Eye size={13} />
                      Inspect Details
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenDecision(req)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#108A00] text-xs font-semibold text-white hover:bg-[#0B6B00] transition-colors shadow-xs"
                    >
                      {isApproved ? 'Update Status' : 'Review & Decide'}
                    </button>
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
