import { useState, useMemo } from 'react';
import {
  Search,
  History,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from 'lucide-react';
import type { AdminAuditLog } from './adminTypes';

type AdminAuditTabProps = {
  logs: AdminAuditLog[];
  isLoading: boolean;
  onRefresh: () => void;
};

export default function AdminAuditTab({
  logs,
  isLoading,
  onRefresh: _onRefresh,
}: AdminAuditTabProps) {
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (entityFilter !== 'all' && log.entity_type !== entityFilter) return false;
      if (search.trim()) {
        const query = search.toLowerCase();
        const action = log.action.toLowerCase();
        const target = (log.target_user_id ?? '').toLowerCase();
        const actor = log.actor_id.toLowerCase();
        const entity = log.entity_id.toLowerCase();
        return action.includes(query) || target.includes(query) || actor.includes(query) || entity.includes(query);
      }
      return true;
    });
  }, [logs, entityFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / itemsPerPage));
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(start, start + itemsPerPage);
  }, [filteredLogs, currentPage]);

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
              placeholder="Search by action, target user ID, actor ID, or entity ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] text-sm text-[#17211B] placeholder:text-[#526057] focus:outline-none focus:border-[#108A00] focus:bg-white transition-colors"
            />
          </div>

          <div className="sm:w-64">
            <select
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter audit logs by entity type"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] text-sm text-[#17211B] focus:outline-none focus:border-[#108A00] focus:bg-white transition-colors"
            >
              <option value="all">All Entity Types</option>
              <option value="job_seeker_document">Job Seeker Document</option>
              <option value="job_seeker_profile">Job Seeker Profile</option>
              <option value="additional_role_request">Role Request</option>
              <option value="additional_role_grant">Role Grant</option>
              <option value="platform_admin">Platform Admin</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="py-16 text-center">
          <LoaderCircle size={32} className="animate-spin text-[#108A00] mx-auto mb-3" />
          <p className="text-sm text-[#526057]">Loading administrative audit logs...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && paginatedLogs.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#DCE5DA] p-12 text-center">
          <History size={42} className="text-[#526057] mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-[#17211B] mb-1">No audit records found</h3>
          <p className="text-xs text-[#526057] max-w-sm mx-auto mb-4">
            {search || entityFilter !== 'all'
              ? 'No audit log entries match your active query. Try clearing your search.'
              : 'Audit history is created as administrators approve or request changes.'}
          </p>
          {(search || entityFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setEntityFilter('all');
              }}
              className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00]"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Audit Log Table */}
      {!isLoading && paginatedLogs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#526057] px-1">
            <span>
              Showing {filteredLogs.length} audit event{filteredLogs.length === 1 ? '' : 's'}
            </span>
            <span>
              Page {currentPage} of {totalPages}
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8FAF7] border-b border-[#E8EEE6] text-[#526057] font-semibold">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Entity Type</th>
                    <th className="py-3 px-4">Target User</th>
                    <th className="py-3 px-4">Actor (Admin)</th>
                    <th className="py-3 px-4">State Transition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EEE6]">
                  {paginatedLogs.map((log) => {
                    const date = new Date(log.created_at);
                    const formattedDate = date.toLocaleString();
                    const reason = (log.new_state?.reason as string | undefined) ?? (log.new_state?.review_reason as string | undefined);

                    return (
                      <tr key={log.id} className="hover:bg-[#F8FAF7]/60 transition-colors">
                        <td className="py-3 px-4 text-[#526057] whitespace-nowrap">
                          {formattedDate}
                        </td>

                        <td className="py-3 px-4 font-semibold text-[#17211B] capitalize whitespace-nowrap">
                          {log.action.replace(/_/g, ' ')}
                        </td>

                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-mono">
                            {log.entity_type}
                          </span>
                        </td>

                        <td className="py-3 px-4 font-mono text-[11px] text-[#526057] truncate max-w-[140px]" title={log.target_user_id ?? ''}>
                          {log.target_user_id || '—'}
                        </td>

                        <td className="py-3 px-4 font-mono text-[11px] text-[#526057] truncate max-w-[140px]" title={log.actor_id}>
                          {log.actor_id}
                        </td>

                        <td className="py-3 px-4 max-w-xs">
                          <div className="space-y-1">
                            {log.previous_state && log.new_state ? (
                              <div className="flex items-center gap-1.5 font-mono text-[10px]">
                                <span className="text-slate-500">
                                  {(log.previous_state.status as string) || (log.previous_state.review_status as string) || 'prev'}
                                </span>
                                <ArrowRight size={10} className="text-[#526057]" />
                                <span className="font-bold text-[#108A00]">
                                  {(log.new_state.status as string) || (log.new_state.review_status as string) || 'new'}
                                </span>
                              </div>
                            ) : log.new_state ? (
                              <span className="font-mono text-[10px] text-slate-600">
                                {JSON.stringify(log.new_state)}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}

                            {reason && (
                              <p className="text-[11px] text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60 truncate" title={reason}>
                                Reason: {reason}
                              </p>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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
