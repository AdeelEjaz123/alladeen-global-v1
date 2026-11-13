import {
  Briefcase,
  Users,
  Clock,
  ShieldCheck,
  UserCheck,
  ChevronRight,
  Send,
} from 'lucide-react';
import type { EmployerMeData, EmployerOverviewData, RecentApplicant } from './employerTypes';

type EmployerOverviewTabProps = {
  employerData: EmployerMeData;
  overview: EmployerOverviewData | null;
  isLoading: boolean;
  onNavigateTab: (tab: 'jobs' | 'applicants' | 'profile') => void;
  onSelectApplicant: (applicant: RecentApplicant) => void;
  onOpenCreateJob: () => void;
};

export default function EmployerOverviewTab({
  employerData,
  overview,
  isLoading,
  onNavigateTab,
  onSelectApplicant,
  onOpenCreateJob,
}: EmployerOverviewTabProps) {
  const profile = employerData.profile;
  const metrics = overview?.metrics;

  return (
    <div className="space-y-6">
      {/* 1. Employer Organization Header Banner */}
      <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#0B6B00] via-[#108A00] to-[#159447] p-6 text-white shadow-[0_20px_55px_rgba(16,138,0,0.16)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-24 h-64 w-64 rounded-full border-[30px] border-white/[0.08]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/3 h-52 w-52 rounded-full bg-[#B7F3A8]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-semibold">
              <ShieldCheck size={14} /> Verified Employer Portal
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {profile.organization_name || 'Organization Workspace'}
            </h1>
            <p className="text-xs text-white/70 max-w-xl">
              Manage your company's career opportunities, track candidate pipelines through review and interviews, and hire
              verified global talent.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-2.5">
              <div className="text-[10px] font-medium uppercase tracking-wider text-white/60">Representative</div>
              <div className="text-sm font-bold text-white mt-0.5">
                {profile.representative_name || employerData.email}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenCreateJob}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B6B00] shadow-lg transition-colors hover:bg-[#EFF8EC]"
            >
              <Send size={14} /> Post New Job
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Published Jobs */}
        <div
          onClick={() => onNavigateTab('jobs')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-[#108A00] transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Live Jobs</span>
            <div className="w-9 h-9 rounded-lg bg-[#EFF8EC] text-[#108A00] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Briefcase size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.published_jobs ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">active listings</span>
          </div>
          <div className="mt-2 text-[11px] text-[#108A00] font-medium flex items-center gap-1">
            <span>{metrics?.total_jobs ?? 0} total postings created</span>
          </div>
        </div>

        {/* Pending Moderation */}
        <div
          onClick={() => onNavigateTab('jobs')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-amber-400 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Pending Approval</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Clock size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.pending_jobs ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">in admin moderation</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-700 font-medium">Awaiting platform verification</div>
        </div>

        {/* Total Applicants Received */}
        <div
          onClick={() => onNavigateTab('applicants')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-[#108A00] transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Applicants Received</span>
            <div className="w-9 h-9 rounded-lg bg-[#EFF8EC] text-[#108A00] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.total_applicants ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">candidate applications</span>
          </div>
          <div className="mt-2 text-[11px] text-[#526057]">To your organization's jobs</div>
        </div>

        {/* Shortlisted & Interviewing */}
        <div
          onClick={() => onNavigateTab('applicants')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-emerald-500 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">In Pipeline</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <UserCheck size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading
                ? '...'
                : (metrics?.shortlisted_applicants ?? 0) + (metrics?.interviewing_applicants ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">shortlisted / interview</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-700 font-medium">
            {metrics?.hired_applicants ?? 0} candidate(s) hired
          </div>
        </div>
      </div>

      {/* 3. Operational Privacy & Compliance Safeguards */}
      <div className="bg-[#EFF8EC]/60 border border-[#DCE5DA] rounded-xl p-4 text-xs text-[#17211B] space-y-2">
        <div className="font-semibold text-sm text-[#108A00] flex items-center gap-1.5">
          <ShieldCheck size={16} /> Employer Privacy &amp; Data Safeguards
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[#526057] pt-1">
          <div>
            • <strong>Identity Document Privacy:</strong> National ID (CNIC), passport, police, and medical documents
            are strictly confidential and are never revealed to employers.
          </div>
          <div>
            • <strong>Location Privacy:</strong> Candidate locations are provided as City and Country only. Exact home
            and street addresses remain private.
          </div>
          <div>
            • <strong>Authorized CV Access:</strong> Candidate resumes/CVs can only be viewed through the authenticated
            platform document stream for candidates who explicitly applied to your jobs.
          </div>
          <div>
            • <strong>Job Moderation:</strong> New jobs and significant modifications to live listings require Admin
            moderation before publication to maintain platform integrity.
          </div>
        </div>
      </div>

      {/* 4. Recent Applicants Table */}
      <div className="bg-white border border-[#DCE5DA] rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#17211B]">Recent Applicants</h2>
            <p className="text-xs text-[#526057]">Candidates who recently applied to your job postings</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('applicants')}
            className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00] transition-colors"
          >
            View all applicants &rarr;
          </button>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-[#526057]">Loading recent applications...</div>
        ) : overview?.recentApplicants.length ? (
          <div className="divide-y divide-[#DCE5DA]/60">
            {overview.recentApplicants.map((app) => (
              <div
                key={app.application_id}
                onClick={() => onSelectApplicant(app)}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[#F8FAF7] px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#17211B] text-sm">{app.candidate_name}</span>
                    {app.candidate_verification_status === 'approved' && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        <ShieldCheck size={11} className="text-[#108A00]" /> Verified Talent
                      </span>
                    )}
                  </div>
                  <div className="text-[#108A00] font-medium mt-0.5">{app.candidate_occupation}</div>
                  <div className="text-[#526057] text-[11px]">
                    Applied for: <strong className="text-[#17211B]">{app.job_title}</strong> &bull;{' '}
                    {app.candidate_city ? `${app.candidate_city}, ` : ''}
                    {app.candidate_country}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      app.status === 'hired' || app.status === 'accepted'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : app.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : app.status === 'shortlisted' || app.status === 'interview_scheduled'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {app.status.replace(/_/g, ' ')}
                  </span>
                  <ChevronRight size={16} className="text-[#526057]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-[#526057]">
            <Users size={28} className="mx-auto text-[#526057]/40 mb-2" />
            No applications received yet. As candidates and agents apply for your live job postings, they will appear here.
          </div>
        )}
      </div>
    </div>
  );
}
