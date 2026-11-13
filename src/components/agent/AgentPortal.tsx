import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Briefcase,
  FileCheck,
  LayoutDashboard,
  ArrowLeft,
  RotateCw,
  LogOut,
  Award,
} from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { apiGet } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import type {
  AgentApplicationRecord,
  AgentOverviewData,
  AgentProfile,
  JobListing,
  LinkedCandidate,
} from './agentTypes';
import AgentOverviewTab from './AgentOverviewTab';
import AgentCandidatesTab from './AgentCandidatesTab';
import AgentJobsTab from './AgentJobsTab';
import AgentApplicationsTab from './AgentApplicationsTab';

type AgentPortalProps = {
  user: SupabaseUser;
  agentProfile: AgentProfile;
  onReturnHome: () => void;
};

export default function AgentPortal({
  user: _user,
  agentProfile,
  onReturnHome,
}: AgentPortalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'candidates' | 'jobs' | 'applications'>('overview');
  const [overview, setOverview] = useState<AgentOverviewData | null>(null);
  const [candidates, setCandidates] = useState<LinkedCandidate[]>([]);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [applications, setApplications] = useState<AgentApplicationRecord[]>([]);
  const [preselectedCandidate, setPreselectedCandidate] = useState<LinkedCandidate | null>(null);

  const [isLoadingOverview, setIsLoadingOverview] = useState(true);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(true);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [isLoadingApps, setIsLoadingApps] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load Overview Data
  const loadOverview = useCallback(async () => {
    setIsLoadingOverview(true);
    try {
      const data = await apiGet<AgentOverviewData>('/agent/overview');
      setOverview(data);
    } catch {
      // handled
    } finally {
      setIsLoadingOverview(false);
    }
  }, []);

  // Load Linked Candidates
  const loadCandidates = useCallback(async () => {
    setIsLoadingCandidates(true);
    try {
      const data = await apiGet<LinkedCandidate[]>('/agent/candidates');
      setCandidates(data);
    } catch {
      // handled
    } finally {
      setIsLoadingCandidates(false);
    }
  }, []);

  // Load Jobs
  const loadJobs = useCallback(async () => {
    setIsLoadingJobs(true);
    setJobsError(null);
    try {
      const data = await apiGet<JobListing[]>('/agent/jobs');
      setJobs(data);
    } catch (error) {
      setJobsError(error instanceof Error ? error.message : 'Could not load published jobs.');
    } finally {
      setIsLoadingJobs(false);
    }
  }, []);

  // Load Applications
  const loadApplications = useCallback(async () => {
    setIsLoadingApps(true);
    try {
      const data = await apiGet<AgentApplicationRecord[]>('/agent/applications');
      setApplications(data);
    } catch {
      // handled
    } finally {
      setIsLoadingApps(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    void Promise.resolve().then(() => {
      void loadOverview();
      void loadCandidates();
      void loadJobs();
      void loadApplications();
    });
  }, [loadOverview, loadCandidates, loadJobs, loadApplications]);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await Promise.allSettled([
      loadOverview(),
      loadCandidates(),
      loadJobs(),
      loadApplications(),
    ]);
    setIsRefreshing(false);
  };

  const handleSelectCandidateForJob = (candidate: LinkedCandidate) => {
    setPreselectedCandidate(candidate);
    setActiveTab('jobs');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    onReturnHome();
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(20,168,0,0.07),_transparent_34%),linear-gradient(180deg,_#F7FBF5_0%,_#F8FAF7_420px)] text-[#17211B] flex flex-col">
      {/* 1. Header Bar */}
      <header className="sticky top-0 z-40 border-b border-[#DCE5DA]/80 bg-white/90 shadow-[0_8px_28px_rgba(23,33,27,0.05)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReturnHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DCE5DA] hover:bg-[#F8FAF7] text-xs font-semibold text-[#526057] hover:text-[#17211B] transition-colors"
            >
              <ArrowLeft size={14} /> Marketplace
            </button>
            <div className="h-4 w-px bg-[#DCE5DA]" />
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#17211B] tracking-tight">AllahDeen Global</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                Agent Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 text-xs">
            {/* Tier Badge */}
            <div className="hidden sm:flex items-center gap-1 text-[#526057]">
              <Award size={13} className="text-amber-500" />
              <span>Tier: <strong>{agentProfile.tier || 'Not configured'}</strong></span>
            </div>

            {/* Refresh */}
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={isRefreshing}
              className="p-1.5 rounded-lg border border-[#DCE5DA] hover:bg-[#F8FAF7] text-[#526057] transition-colors"
              title="Refresh all data"
              aria-label="Refresh data"
            >
              <RotateCw size={14} className={isRefreshing ? 'animate-spin text-[#108A00]' : ''} />
            </button>

            {/* Sign Out */}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#DCE5DA] hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-semibold text-[#526057] transition-colors"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* 2. Navigation Tabs */}
        <nav aria-label="Agent workspace" className="mx-auto flex max-w-7xl gap-2 overflow-x-auto border-t border-[#DCE5DA]/60 px-4 py-2 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'overview'
                ? 'bg-[#EFF8EC] text-[#0B6B00] shadow-sm ring-1 ring-[#108A00]/10'
                : 'text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
            }`}
          >
            <LayoutDashboard size={14} /> Overview
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('candidates')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'candidates'
                ? 'bg-[#EFF8EC] text-[#0B6B00] shadow-sm ring-1 ring-[#108A00]/10'
                : 'text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
            }`}
          >
            <Users size={14} /> Linked Candidates ({candidates.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'jobs'
                ? 'bg-[#EFF8EC] text-[#0B6B00] shadow-sm ring-1 ring-[#108A00]/10'
                : 'text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
            }`}
          >
            <Briefcase size={14} /> Job Search &amp; Apply ({jobs.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'applications'
                ? 'bg-[#EFF8EC] text-[#0B6B00] shadow-sm ring-1 ring-[#108A00]/10'
                : 'text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
            }`}
          >
            <FileCheck size={14} /> Application Tracking ({applications.length})
          </button>
        </nav>
      </header>

      {/* 3. Main Tab Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {activeTab === 'overview' && (
          <AgentOverviewTab
            agentProfile={agentProfile}
            overview={overview}
            isLoading={isLoadingOverview}
            jobsCount={jobs.length}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'candidates' && (
          <AgentCandidatesTab
            candidates={candidates}
            isLoading={isLoadingCandidates}
            onRefresh={loadCandidates}
            onSelectCandidateForJob={handleSelectCandidateForJob}
          />
        )}

        {activeTab === 'jobs' && (
          <AgentJobsTab
            jobs={jobs}
            candidates={candidates}
            preselectedCandidate={preselectedCandidate}
            isLoadingJobs={isLoadingJobs}
            jobsError={jobsError}
            onRetry={() => void loadJobs()}
            onApplicationSubmitted={() => {
              void loadApplications();
              void loadOverview();
              void loadCandidates();
            }}
          />
        )}

        {activeTab === 'applications' && (
          <AgentApplicationsTab
            applications={applications}
            isLoading={isLoadingApps}
            onRefresh={loadApplications}
          />
        )}
      </main>
    </div>
  );
}
