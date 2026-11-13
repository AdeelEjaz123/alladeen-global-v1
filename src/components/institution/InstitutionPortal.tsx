import { useState, useEffect, useCallback } from 'react';
import {
  GraduationCap,
  BookOpen,
  Users,
  Building2,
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
  InstitutionMeData,
  InstitutionOverviewData,
  InstitutionCourse,
  InstitutionOrganization,
} from './institutionTypes';
import InstitutionOverviewTab from './InstitutionOverviewTab';
import InstitutionCoursesTab from './InstitutionCoursesTab';
import { InstitutionLearnersTab } from './InstitutionLearnersTab';
import { InstitutionProfileTab } from './InstitutionProfileTab';

type InstitutionPortalProps = {
  user: SupabaseUser;
  institutionData: InstitutionMeData;
  onReturnHome: () => void;
};

export default function InstitutionPortal({
  user: _user,
  institutionData: initialInstitutionData,
  onReturnHome,
}: InstitutionPortalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'learners' | 'profile'>('overview');
  const [institutionData, setInstitutionData] = useState<InstitutionMeData>(initialInstitutionData);
  const [overview, setOverview] = useState<InstitutionOverviewData | null>(null);
  const [courses, setCourses] = useState<InstitutionCourse[]>([]);

  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [isLoadingOverview, setIsLoadingOverview] = useState(true);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load Overview Data
  const loadOverview = useCallback(async () => {
    setIsLoadingOverview(true);
    try {
      const data = await apiGet<InstitutionOverviewData>('/institution/overview');
      setOverview(data);
    } catch {
      // handled
    } finally {
      setIsLoadingOverview(false);
    }
  }, []);

  // Load Courses
  const loadCourses = useCallback(async () => {
    setIsLoadingCourses(true);
    try {
      const data = await apiGet<InstitutionCourse[]>('/institution/courses');
      setCourses(data);
    } catch {
      // handled
    } finally {
      setIsLoadingCourses(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    void Promise.resolve().then(() => {
      void loadOverview();
      void loadCourses();
    });
  }, [loadOverview, loadCourses]);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([loadOverview(), loadCourses()]);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    onReturnHome();
  };

  const handleProfileUpdated = (updated: InstitutionOrganization) => {
    setInstitutionData((prev) => ({
      ...prev,
      profile: updated,
    }));
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(20,168,0,0.07),_transparent_34%),linear-gradient(180deg,_#F7FBF5_0%,_#F8FAF7_420px)] text-[#17211B] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#DCE5DA]/80 bg-white/90 shadow-[0_8px_28px_rgba(23,33,27,0.05)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left branding */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onReturnHome}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
                title="Return to Main Site"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Main Site</span>
              </button>

              <div className="h-5 w-px bg-gray-200" />

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#EFF8EC] border border-[#A6E897] flex items-center justify-center text-[#108A00]">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm tracking-tight text-[#17211B]">
                      AllahDeen
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#108A00] text-white">
                      Institution Portal
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 truncate max-w-[200px] sm:max-w-[320px]">
                    {institutionData.profile.institution_name}
                  </p>
                </div>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCreateCourseOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#108A00] text-white hover:bg-[#0d6e00] transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Course</span>
              </button>

              <button
                type="button"
                onClick={handleRefreshAll}
                disabled={isRefreshing}
                className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                title="Refresh Workspace"
              >
                <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>

              <div className="h-5 w-px bg-gray-200 hidden sm:block" />

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-red-700 px-2 py-1.5 rounded-md hover:bg-red-50 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav aria-label="Institution workspace" className="flex items-center gap-2 overflow-x-auto scrollbar-none border-t border-[#DCE5DA]/60 py-2">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-[#108A00] bg-[#EFF8EC] text-[#0B6B00]'
                  : 'border-transparent text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('courses')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'courses'
                  ? 'border-[#108A00] bg-[#EFF8EC] text-[#0B6B00]'
                  : 'border-transparent text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Courses & LMS Modules</span>
              {courses.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-700 font-semibold">
                  {courses.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('learners')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'learners'
                  ? 'border-[#108A00] bg-[#EFF8EC] text-[#0B6B00]'
                  : 'border-transparent text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Enrolled Learners</span>
              {overview?.metrics && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-700 font-semibold">
                  {overview.metrics.total_learners}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'border-[#108A00] bg-[#EFF8EC] text-[#0B6B00]'
                  : 'border-transparent text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Institution Profile</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {activeTab === 'overview' && (
          <InstitutionOverviewTab
            institutionData={institutionData}
            overview={overview}
            isLoading={isLoadingOverview}
            onNavigateTab={setActiveTab}
            onSelectEnrollment={() => setActiveTab('learners')}
            onOpenCreateCourse={() => {
              setActiveTab('courses');
              setIsCreateCourseOpen(true);
            }}
          />
        )}

        {activeTab === 'courses' && (
          <InstitutionCoursesTab
            courses={courses}
            isLoading={isLoadingCourses}
            onRefresh={loadCourses}
            onViewCourseLearners={() => setActiveTab('learners')}
            isCreateModalOpen={isCreateCourseOpen}
            onOpenCreateModal={() => setIsCreateCourseOpen(true)}
            onCloseCreateModal={() => setIsCreateCourseOpen(false)}
          />
        )}

        {activeTab === 'learners' && (
          <InstitutionLearnersTab
            courses={courses}
            onRefreshCourses={loadCourses}
          />
        )}

        {activeTab === 'profile' && (
          <InstitutionProfileTab
            initialProfile={institutionData.profile}
            onProfileUpdated={handleProfileUpdated}
          />
        )}
      </main>
    </div>
  );
}
