import {
  BookOpen,
  GraduationCap,
  Users,
  Clock,
  ShieldCheck,
  ChevronRight,
  Plus,
  Award,
} from 'lucide-react';
import type {
  InstitutionMeData,
  InstitutionOverviewData,
  RecentEnrollment,
} from './institutionTypes';

type InstitutionOverviewTabProps = {
  institutionData: InstitutionMeData;
  overview: InstitutionOverviewData | null;
  isLoading: boolean;
  onNavigateTab: (tab: 'courses' | 'learners' | 'profile') => void;
  onSelectEnrollment: (enrollment: RecentEnrollment) => void;
  onOpenCreateCourse: () => void;
};

export default function InstitutionOverviewTab({
  institutionData,
  overview,
  isLoading,
  onNavigateTab,
  onSelectEnrollment,
  onOpenCreateCourse,
}: InstitutionOverviewTabProps) {
  const profile = institutionData.profile;
  const metrics = overview?.metrics;

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#0B6B00] via-[#108A00] to-[#159447] p-6 text-white shadow-[0_20px_55px_rgba(16,138,0,0.16)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-24 h-64 w-64 rounded-full border-[30px] border-white/[0.08]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/3 h-52 w-52 rounded-full bg-[#B7F3A8]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-semibold">
              <ShieldCheck size={14} /> Accredited Training Institution Portal
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {profile.institution_name || 'Institution Workspace'}
            </h1>
            <p className="text-xs text-white/70 max-w-xl">
              Publish accredited vocational courses, curate LMS modules and lesson plans, and track student trade
              mastery and certifications.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-2.5">
              <div className="text-[10px] font-medium uppercase tracking-wider text-white/60">Contact Person</div>
              <div className="text-sm font-bold text-white mt-0.5">
                {profile.contact_person || institutionData.email}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenCreateCourse}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B6B00] shadow-lg transition-colors hover:bg-[#EFF8EC]"
            >
              <Plus size={14} /> Add New Course
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Published Courses */}
        <div
          onClick={() => onNavigateTab('courses')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-[#108A00] transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Live Courses</span>
            <div className="w-9 h-9 rounded-lg bg-[#EFF8EC] text-[#108A00] flex items-center justify-center group-hover:scale-105 transition-transform">
              <BookOpen size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.published_courses ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">accredited offerings</span>
          </div>
          <div className="mt-2 text-[11px] text-[#108A00] font-medium flex items-center gap-1">
            <span>{metrics?.total_courses ?? 0} total courses managed</span>
          </div>
        </div>

        {/* Pending Moderation Courses */}
        <div
          onClick={() => onNavigateTab('courses')}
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
              {isLoading ? '...' : (metrics?.pending_courses ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">under Admin review</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-700 font-medium">Awaiting platform verification</div>
        </div>

        {/* Total Enrolled Learners */}
        <div
          onClick={() => onNavigateTab('learners')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-[#108A00] transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Enrolled Learners</span>
            <div className="w-9 h-9 rounded-lg bg-[#EFF8EC] text-[#108A00] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.total_learners ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">active registrations</span>
          </div>
          <div className="mt-2 text-[11px] text-[#526057]">Across your institution's programs</div>
        </div>

        {/* Graduated / Certified */}
        <div
          onClick={() => onNavigateTab('learners')}
          className="bg-white border border-[#DCE5DA] rounded-xl p-5 hover:border-emerald-500 transition-all cursor-pointer shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526057]">Certificates Issued</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Award size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#17211B]">
              {isLoading ? '...' : (metrics?.graduated_learners ?? 0)}
            </span>
            <span className="text-xs text-[#526057]">graduated tradesmen</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-700 font-medium">Accredited certifications awarded</div>
        </div>
      </div>

      {/* 3. Operational Safeguards & Instructions */}
      <div className="bg-[#EFF8EC]/60 border border-[#DCE5DA] rounded-xl p-4 text-xs text-[#17211B] space-y-2">
        <div className="font-semibold text-sm text-[#108A00] flex items-center gap-1.5">
          <ShieldCheck size={16} /> Training Institution Policies &amp; Accreditation Standards
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[#526057] pt-1">
          <div>
            • <strong>Curriculum Moderation:</strong> All vocational course offerings and significant syllabus amendments
            require Admin approval to guarantee industry alignment.
          </div>
          <div>
            • <strong>Learner Data Privacy:</strong> Learners' personal identity records (CNIC, passport, personal documents)
            are protected and inaccessible. Only LMS academic records are maintained.
          </div>
          <div>
            • <strong>Verified Trade Certificates:</strong> Certificates awarded via the platform generate authentic
            verification identifiers matching employer qualification checks.
          </div>
          <div>
            • <strong>LMS Modules:</strong> Add videos, technical diagrams, lab assignments, and trade quizzes directly
            to published courses.
          </div>
        </div>
      </div>

      {/* 4. Recent Enrollments */}
      <div className="bg-white border border-[#DCE5DA] rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#17211B]">Recent Course Enrollments</h2>
            <p className="text-xs text-[#526057]">Learners actively registered in your training programs</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('learners')}
            className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00] transition-colors"
          >
            View all learners &rarr;
          </button>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-[#526057]">Loading recent enrollments...</div>
        ) : overview?.recentEnrollments.length ? (
          <div className="divide-y divide-[#DCE5DA]/60">
            {overview.recentEnrollments.map((enrollment) => (
              <div
                key={enrollment.enrollment_id}
                onClick={() => onSelectEnrollment(enrollment)}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[#F8FAF7] px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#17211B] text-sm">{enrollment.learner_name}</span>
                    {enrollment.learner_verification_status === 'approved' && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        <ShieldCheck size={11} className="text-[#108A00]" /> Verified Talent
                      </span>
                    )}
                  </div>
                  <div className="text-[#108A00] font-medium mt-0.5">{enrollment.course_title}</div>
                  <div className="text-[#526057] text-[11px]">
                    Enrolled on: {new Date(enrollment.enrolled_at).toLocaleDateString()} &bull; Progress:{' '}
                    <strong>{enrollment.progress_percent}%</strong>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-24 bg-gray-200 rounded-full h-2 overflow-hidden hidden sm:block">
                    <div
                      className="bg-[#108A00] h-2 rounded-full transition-all"
                      style={{ width: `${enrollment.progress_percent}%` }}
                    />
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      enrollment.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {enrollment.status.replace(/_/g, ' ')}
                  </span>
                  <ChevronRight size={16} className="text-[#526057]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-[#526057]">
            <GraduationCap size={28} className="mx-auto text-[#526057]/40 mb-2" />
            No enrollments yet. When learners register for your published courses, their progress will appear here.
          </div>
        )}
      </div>
    </div>
  );
}
