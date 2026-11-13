import { useState } from 'react';
import { Users, FileCheck, Clock, CheckCircle2, Copy, Check, Award, ShieldCheck, Briefcase } from 'lucide-react';
import type { AgentOverviewData, AgentProfile } from './agentTypes';

type AgentOverviewTabProps = {
  agentProfile: AgentProfile;
  overview: AgentOverviewData | null;
  isLoading: boolean;
  jobsCount: number;
  onNavigateTab: (tab: 'candidates' | 'jobs' | 'applications') => void;
};

export default function AgentOverviewTab({
  agentProfile,
  overview,
  isLoading,
  jobsCount,
  onNavigateTab,
}: AgentOverviewTabProps) {
  const [copiedCode, setCopiedCode] = useState(false);

  const copyReferralCode = async () => {
    if (!agentProfile.referralCode) return;
    try {
      await navigator.clipboard.writeText(agentProfile.referralCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore
    }
  };

  const metrics = overview?.metrics;

  return (
    <div className="space-y-6">
      {/* 1. Header Banner with Tier & Referral Code */}
      <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#0B6B00] via-[#108A00] to-[#159447] p-6 text-white shadow-[0_20px_55px_rgba(16,138,0,0.16)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-24 h-64 w-64 rounded-full border-[30px] border-white/[0.08]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/3 h-52 w-52 rounded-full bg-[#B7F3A8]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-semibold">
              <ShieldCheck size={14} /> Approved Agent Portal
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Agent Operations Workspace</h1>
            <p className="text-xs text-white/70 max-w-xl">
              Guide and support your linked Job Seekers, track candidate verification milestones, and submit verified
              job applications on their behalf.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Admin-assigned Tier Indicator */}
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-2.5">
              <div className="text-[10px] font-medium uppercase tracking-wider text-white/60">Admin Assigned Tier</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Award size={16} className="text-amber-400" />
                <span className="text-sm font-bold text-white">
                  {agentProfile.tier ? agentProfile.tier : 'Not configured'}
                </span>
              </div>
            </div>

            {/* Referral Code Box */}
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-2.5">
              <div className="text-[10px] font-medium uppercase tracking-wider text-white/60">Your Referral Code</div>
              <div className="flex items-center gap-2 mt-0.5">
                <code className="text-sm font-mono font-bold text-emerald-300">{agentProfile.referralCode}</code>
                <button
                  type="button"
                  onClick={copyReferralCode}
                  className="p-1 rounded hover:bg-white/10 text-white/80 hover:text-white transition-colors"
                  title="Copy referral code"
                  aria-label="Copy referral code"
                >
                  {copiedCode ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('jobs')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#0B6B00] shadow-lg transition-colors hover:bg-[#EFF8EC]"
            >
              <Briefcase size={16} aria-hidden="true" />
              Browse jobs ({jobsCount})
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Linked Candidates */}
        <div
          onClick={() => onNavigateTab('candidates')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-[#108A00] transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Linked Candidates</span>
            <div className="w-9 h-9 rounded-lg bg-[#EFF8EC] text-[#108A00] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.total_linked_candidates ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">total talent linked</span>
          </div>
          <div className="mt-2 text-[11px] text-[#108A00] font-medium flex items-center gap-1">
            <span>{metrics?.verified_candidates ?? 0} Verified Talent</span>
          </div>
        </div>

        {/* Applications Submitted */}
        <div
          onClick={() => onNavigateTab('applications')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-[#108A00] transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Applications Submitted</span>
            <div className="w-9 h-9 rounded-lg bg-[#EFF8EC] text-[#108A00] flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileCheck size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.total_applications_submitted ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">candidate submissions</span>
          </div>
          <div className="mt-2 text-[11px] text-[#526057]">Submitted on behalf of talent</div>
        </div>

        {/* Pending Application Activity */}
        <div
          onClick={() => onNavigateTab('applications')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-amber-400 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Pending Decisions</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Clock size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.pending_applications ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">in active review</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-700 font-medium">Awaiting employer / portal review</div>
        </div>

        {/* Accepted Applications */}
        <div
          onClick={() => onNavigateTab('applications')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-emerald-500 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Accepted Candidates</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.accepted_applications ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">placed talent</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-700 font-medium">Successfully accepted</div>
        </div>
      </div>

      {/* 3. Operational Rules & Compliance Notice */}
      <div className="bg-[#EFF8EC]/60 border border-[#DCE5DA] rounded-xl p-4 text-xs text-[#17211B] space-y-2">
        <div className="font-semibold text-sm text-[#108A00] flex items-center gap-1.5">
          <ShieldCheck size={16} /> Agent Operational Safeguards &amp; Privacy Rules
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[#526057] pt-1">
          <div>
            • <strong>Read-Only Candidate Access:</strong> Agents can view candidate qualifications, experience, and skills
            to guide applications. Editing candidate profiles or uploading files on their behalf is disabled.
          </div>
          <div>
            • <strong>Document Privacy Protection:</strong> National ID (CNIC) front/back and passport documents remain
            strictly confidential and are never accessible to Agents.
          </div>
          <div>
            • <strong>Fixed Relationship:</strong> Job Seekers linked to an Agent cannot leave or change agents
            independently. All changes are governed by platform administrators.
          </div>
          <div>
            • <strong>Verified Submissions:</strong> Applications submitted on behalf of candidates record your Agent identity
            and prevent duplicate submissions.
          </div>
        </div>
      </div>

      {/* 4. Recent Application Submissions */}
      <div className="bg-white border border-[#DCE5DA] rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#17211B]">Recent Application Submissions</h2>
            <p className="text-xs text-[#526057]">Applications submitted on behalf of linked candidates</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('applications')}
            className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00] transition-colors"
          >
            View all applications &rarr;
          </button>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-[#526057]">Loading application activity...</div>
        ) : overview?.recentApplications.length ? (
          <div className="divide-y divide-[#DCE5DA]/60">
            {overview.recentApplications.map((app) => (
              <div key={app.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-semibold text-[#17211B] text-sm">{app.job_title}</div>
                  <div className="text-[#526057]">
                    {app.job_company} &bull; {app.job_location}
                  </div>
                  <div className="text-[#108A00] font-medium mt-0.5">Candidate: {app.candidate_name}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      app.status === 'accepted'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : app.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {app.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[11px] text-[#526057]">
                    {new Date(app.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-[#526057]">
            <Briefcase size={28} className="mx-auto text-[#526057]/40 mb-2" />
            No applications submitted yet. Browse active jobs to apply on behalf of linked candidates.
          </div>
        )}
      </div>
    </div>
  );
}
