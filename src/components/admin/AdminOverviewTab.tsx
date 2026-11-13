import { FileCheck, Users, ShieldCheck, Award, History, Clock, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { AdminOverview } from './adminTypes';

type AdminOverviewTabProps = {
  overview: AdminOverview | null;
  isLoading: boolean;
  onNavigateTab: (tab: 'documents' | 'candidates' | 'roles' | 'audit') => void;
};

export default function AdminOverviewTab({
  overview,
  isLoading,
  onNavigateTab,
}: AdminOverviewTabProps) {
  if (isLoading && !overview) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-[#DCE5DA] animate-pulse p-6" />
          ))}
        </div>
      </div>
    );
  }

  const pendingDocs = overview?.pendingDocuments ?? 0;
  const pendingRoles = overview?.pendingRoleRequests ?? 0;
  const pendingProfiles = overview?.pendingProfiles ?? 0;
  const approvedProfiles = overview?.approvedProfiles ?? 0;
  const approvedRoles = overview?.approvedRoleGrants ?? 0;
  const totalAudits = overview?.totalAudits ?? 0;

  return (
    <div className="space-y-8">
      {/* Top Banner Alert if pending reviews exist */}
      {(pendingDocs > 0 || pendingRoles > 0 || pendingProfiles > 0) && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
              <Clock size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-amber-950 text-sm">
                Items Awaiting Administrative Decision
              </h3>
              <p className="text-amber-800 text-xs mt-0.5">
                {pendingDocs} document{pendingDocs === 1 ? '' : 's'}, {pendingRoles} role request{pendingRoles === 1 ? '' : 's'}, and {pendingProfiles} candidate profile{pendingProfiles === 1 ? '' : 's'} require review.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {pendingDocs > 0 && (
              <button
                type="button"
                onClick={() => onNavigateTab('documents')}
                className="px-3 py-1.5 rounded-full bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition-colors"
              >
                Review Documents ({pendingDocs})
              </button>
            )}
            {pendingRoles > 0 && (
              <button
                type="button"
                onClick={() => onNavigateTab('roles')}
                className="px-3 py-1.5 rounded-full bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition-colors"
              >
                Review Roles ({pendingRoles})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* 1. Pending Documents */}
        <div
          onClick={() => onNavigateTab('documents')}
          className="bg-white rounded-2xl border border-[#DCE5DA] p-6 shadow-sm hover:border-[#108A00] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#526057] uppercase tracking-wider">
                Document Queue
              </p>
              <h3 className="text-3xl font-bold text-[#17211B] mt-1.5">
                {pendingDocs}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#EFF8EC] text-[#108A00] flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileCheck size={24} />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E8EEE6] flex items-center justify-between text-xs text-[#526057]">
            <span>Pending & Corrections</span>
            <span className="font-semibold text-[#108A00] group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
              Open Queue <ArrowRight size={13} />
            </span>
          </div>
        </div>

        {/* 2. Pending Role Applications */}
        <div
          onClick={() => onNavigateTab('roles')}
          className="bg-white rounded-2xl border border-[#DCE5DA] p-6 shadow-sm hover:border-[#108A00] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#526057] uppercase tracking-wider">
                Role Applications
              </p>
              <h3 className="text-3xl font-bold text-[#17211B] mt-1.5">
                {pendingRoles}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users size={24} />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E8EEE6] flex items-center justify-between text-xs text-[#526057]">
            <span>Agent, Employer, Institution</span>
            <span className="font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
              Review Requests <ArrowRight size={13} />
            </span>
          </div>
        </div>

        {/* 3. Candidate Profiles Pending Verification */}
        <div
          onClick={() => onNavigateTab('candidates')}
          className="bg-white rounded-2xl border border-[#DCE5DA] p-6 shadow-sm hover:border-[#108A00] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#526057] uppercase tracking-wider">
                Candidate Verification
              </p>
              <h3 className="text-3xl font-bold text-[#17211B] mt-1.5">
                {pendingProfiles}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShieldCheck size={24} />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E8EEE6] flex items-center justify-between text-xs text-[#526057]">
            <span>Awaiting Verified badge</span>
            <span className="font-semibold text-purple-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
              View Candidates <ArrowRight size={13} />
            </span>
          </div>
        </div>

        {/* 4. Total Verified Talent */}
        <div className="bg-white rounded-2xl border border-[#DCE5DA] p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#526057] uppercase tracking-wider">
                Verified Talent
              </p>
              <h3 className="text-3xl font-bold text-[#24551C] mt-1.5">
                {approvedProfiles}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award size={24} />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E8EEE6] text-xs text-[#526057]">
            Candidates with verified documents & profile
          </div>
        </div>

        {/* 5. Approved Additional Roles */}
        <div className="bg-white rounded-2xl border border-[#DCE5DA] p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#526057] uppercase tracking-wider">
                Granted Roles
              </p>
              <h3 className="text-3xl font-bold text-[#17211B] mt-1.5">
                {approvedRoles}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <CheckCircle2 size={24} />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E8EEE6] text-xs text-[#526057]">
            Active Agent, Employer & Institution grants
          </div>
        </div>

        {/* 6. Total Audit Records */}
        <div
          onClick={() => onNavigateTab('audit')}
          className="bg-white rounded-2xl border border-[#DCE5DA] p-6 shadow-sm hover:border-[#108A00] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#526057] uppercase tracking-wider">
                Admin Audit Log
              </p>
              <h3 className="text-3xl font-bold text-[#17211B] mt-1.5">
                {totalAudits}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <History size={24} />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E8EEE6] flex items-center justify-between text-xs text-[#526057]">
            <span>Traceable decision logs</span>
            <span className="font-semibold text-slate-700 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
              View History <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Decisions & Policy Guidelines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Audit Activity (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#DCE5DA] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8EEE6]">
            <div>
              <h2 className="text-base font-bold text-[#17211B]">Recent Decision Trail</h2>
              <p className="text-xs text-[#526057]">Recent administrative reviews and verifications</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('audit')}
              className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00] transition-colors"
            >
              View Full History →
            </button>
          </div>

          {overview?.recentAudits && overview.recentAudits.length > 0 ? (
            <div className="divide-y divide-[#E8EEE6]">
              {overview.recentAudits.map((audit) => {
                const date = new Date(audit.created_at);
                const timeString = date.toLocaleString();
                return (
                  <div key={audit.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#17211B] capitalize">
                          {audit.action.replace(/_/g, ' ')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                          {audit.entity_type}
                        </span>
                      </div>
                      <p className="text-[#526057] mt-0.5 truncate font-mono text-[11px]">
                        Target: {audit.target_user_id ?? audit.entity_id}
                      </p>
                    </div>
                    <span className="text-[11px] text-[#526057] whitespace-nowrap shrink-0">
                      {timeString}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-[#526057]">
              No administrative review actions have been recorded yet.
            </div>
          )}
        </div>

        {/* Right Column: Review Protocol Rules */}
        <div className="bg-[#EFF8EC]/60 rounded-2xl border border-[#DCE5DA] p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#17211B] flex items-center gap-2 mb-3">
              <AlertCircle size={16} className="text-[#108A00]" />
              Verification Rules
            </h3>
            <ul className="text-xs text-[#3C4A40] space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-bold text-[#108A00]">•</span>
                <span>
                  <strong>Candidate access:</strong> Job Seeker accounts remain fully usable while their documents are awaiting review.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-[#108A00]">•</span>
                <span>
                  <strong>4 Required Documents:</strong> Photo, CV, CNIC Front, and CNIC Back must all be approved before the Verified badge is awarded.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-[#108A00]">•</span>
                <span>
                  <strong>Role Isolation:</strong> Approving Agent or Employer requests grants only that role. It does not grant Admin or alter the Job Seeker account.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-[#108A00]">•</span>
                <span>
                  <strong>Reason Mandatory:</strong> Every rejection or request for corrections requires an explanation stored in the audit history.
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-[#DCE5DA]/70 text-[11px] text-[#526057]">
            Private files are stored securely in backend storage and accessed via authenticated token streams only.
          </div>
        </div>
      </div>
    </div>
  );
}
