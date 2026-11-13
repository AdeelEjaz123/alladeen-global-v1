import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Briefcase,
  Users,
  LayoutDashboard,
  ArrowLeft,
  RotateCw,
  LogOut,
  Plus,
} from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { apiGet } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import type {
  EmployerApplicantRecord,
  EmployerJob,
  EmployerMeData,
  EmployerOverviewData,
  RecentApplicant,
} from './employerTypes';
import EmployerOverviewTab from './EmployerOverviewTab';
import EmployerJobsTab from './EmployerJobsTab';
import EmployerApplicantsTab from './EmployerApplicantsTab';
import EmployerProfileTab from './EmployerProfileTab';

type EmployerPortalProps = {
  user: SupabaseUser;
  employerData: EmployerMeData;
  onReturnHome: () => void;
};

export default function EmployerPortal({
  user: _user,
  employerData: initialEmployerData,
  onReturnHome,
}: EmployerPortalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'applicants' | 'profile'>('overview');
  const [employerData, setEmployerData] = useState<EmployerMeData>(initialEmployerData);
  const [overview, setOverview] = useState<EmployerOverviewData | null>(null);
  const [jobs, setJobs] = useState<EmployerJob[]>([]);
  const [applicants, setApplicants] = useState<EmployerApplicantRecord[]>([]);

  const [selectedJobIdFilter, setSelectedJobIdFilter] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [isLoadingOverview, setIsLoadingOverview] = useState(true);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load Overview Data
  const loadOverview = useCallback(async () => {
    setIsLoadingOverview(true);
    try {
      const data = await apiGet<EmployerOverviewData>('/employer/overview');
      setOverview(data);
    } catch {
      // handled
    } finally {
      setIsLoadingOverview(false);
    }
  }, []);

  // Load Employer Jobs
  const loadJobs = useCallback(async () => {
    setIsLoadingJobs(true);
    try {
      const data = await apiGet<EmployerJob[]>('/employer/jobs');
      setJobs(data);
    } catch {
      // handled
    } finally {
      setIsLoadingJobs(false);
    }
  }, []);

  // Load Applicants
  const loadApplicants = useCallback(async () => {
    setIsLoadingApplicants(true);
    try {
      const data = await apiGet<EmployerApplicantRecord[]>('/employer/applications');
      setApplicants(data);
    } catch {
      // handled
    } finally {
      setIsLoadingApplicants(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    void Promise.resolve().then(() => {
      void loadOverview();
      void loadJobs();
      void loadApplicants();
    });
  }, [loadOverview, loadJobs, loadApplicants]);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await Promise.allSettled([loadOverview(), loadJobs(), loadApplicants()]);
    setIsRefreshing(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    onReturnHome();
  };

  const handleSelectApplicantFromOverview = (_applicant: RecentApplicant) => {
    setActiveTab('applicants');
  };

  const handleViewJobApplicants = (jobId: string) => {
    setSelectedJobIdFilter(jobId);
    setActiveTab('applicants');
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
                Employer Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 text-xs">
            {/* Post Job Quick Button */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('jobs');
                setIsCreateModalOpen(true);
              }}
              aria-label="Post a job"
              title="Post a job"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs sm:gap-1.5 sm:px-3"
            >
              <Plus size={13} /> <span className="hidden sm:inline">Post Job</span><span className="sm:hidden">Post</span>
            </button>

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
        <nav aria-label="Employer workspace" className="mx-auto flex max-w-7xl gap-2 overflow-x-auto border-t border-[#DCE5DA]/60 px-4 py-2 sm:px-6 lg:px-8">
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
            onClick={() => setActiveTab('jobs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'jobs'
                ? 'bg-[#EFF8EC] text-[#0B6B00] shadow-sm ring-1 ring-[#108A00]/10'
                : 'text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
            }`}
          >
            <Briefcase size={14} /> My Job Listings ({jobs.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedJobIdFilter('all');
              setActiveTab('applicants');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'applicants'
                ? 'bg-[#EFF8EC] text-[#0B6B00] shadow-sm ring-1 ring-[#108A00]/10'
                : 'text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
            }`}
          >
            <Users size={14} /> Candidate Applications ({applicants.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'profile'
                ? 'bg-[#EFF8EC] text-[#0B6B00] shadow-sm ring-1 ring-[#108A00]/10'
                : 'text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
            }`}
          >
            <Building2 size={14} /> Organization Profile
          </button>
        </nav>
      </header>

      {/* 3. Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {activeTab === 'overview' && (
          <EmployerOverviewTab
            employerData={employerData}
            overview={overview}
            isLoading={isLoadingOverview}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onSelectApplicant={handleSelectApplicantFromOverview}
            onOpenCreateJob={() => {
              setActiveTab('jobs');
              setIsCreateModalOpen(true);
            }}
          />
        )}

        {activeTab === 'jobs' && (
          <EmployerJobsTab
            jobs={jobs}
            isLoading={isLoadingJobs}
            onRefresh={() => {
              void loadJobs();
              void loadOverview();
            }}
            onViewJobApplicants={handleViewJobApplicants}
            isCreateModalOpen={isCreateModalOpen}
            onCloseCreateModal={() => setIsCreateModalOpen(false)}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
          />
        )}

        {activeTab === 'applicants' && (
          <EmployerApplicantsTab
            applicants={applicants}
            jobs={jobs}
            selectedJobIdFilter={selectedJobIdFilter}
            isLoading={isLoadingApplicants}
            onRefresh={() => {
              void loadApplicants();
              void loadOverview();
            }}
          />
        )}

        {activeTab === 'profile' && (
          <EmployerProfileTab
            employerData={employerData}
            onProfileUpdated={(updated) => {
              setEmployerData((prev) => ({ ...prev, profile: updated }));
            }}
          />
        )}
      </main>
    </div>
  );
}
