import React, { useState, useEffect, useCallback } from 'react';
import {
  GraduationCap,
  BookOpen,
  PlayCircle,
  FileText,
  HelpCircle,
  ClipboardList,
  CheckCircle,
  Award,
  Clock,
  Search,
  ArrowLeft,
  RotateCw,
  Send,
  Loader2,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  Video
} from 'lucide-react';
import { apiGet, apiPost } from '../../lib/api';
import type {
  CatalogCourse,
  MyEnrollment,
  ClassroomData,
  ClassroomLesson,
} from './lmsTypes';

interface LearnerLMSDashboardProps {
  onReturnHome: () => void;
}

export const LearnerLMSDashboard: React.FC<LearnerLMSDashboardProps> = ({ onReturnHome }) => {
  const [activeTab, setActiveTab] = useState<'my_courses' | 'catalog'>('my_courses');

  // Enrolled Courses State
  const [myEnrollments, setMyEnrollments] = useState<MyEnrollment[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);

  // Catalog State
  const [catalog, setCatalog] = useState<CatalogCourse[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('all');

  // Active Classroom State (when a learner opens a course)
  const [activeEnrollmentId, setActiveEnrollmentId] = useState<string | null>(null);
  const [classroomData, setClassroomData] = useState<ClassroomData | null>(null);
  const [activeLesson, setActiveLesson] = useState<ClassroomLesson | null>(null);
  const [loadingClassroom, setLoadingClassroom] = useState(false);

  // Assignment submission state
  const [assignmentText, setAssignmentText] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState<string | null>(null);

  // Progress update state
  const [updatingProgress, setUpdatingProgress] = useState(false);

  // Enroll in course state
  const [enrollingCourseId, setEnrollingCourseId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [contactModalCourse, setContactModalCourse] = useState<CatalogCourse | null>(null);

  // 1. Fetch My Enrollments
  const fetchMyEnrollments = useCallback(async () => {
    setLoadingEnrollments(true);
    try {
      const data = await apiGet<MyEnrollment[]>('/lms/my-enrollments');
      setMyEnrollments(data);
      // If user has no enrollments initially, switch to catalog so they see available courses
      if (data.length === 0) {
        setActiveTab('catalog');
      }
    } catch {
      // silently handle
    } finally {
      setLoadingEnrollments(false);
    }
  }, []);

  // 2. Fetch Catalog
  const fetchCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const params = new URLSearchParams();
      if (catalogSearch.trim()) params.append('search', catalogSearch.trim());
      if (catalogCategory !== 'all') params.append('category', catalogCategory);
      const url = `/lms/catalog${params.toString() ? `?${params.toString()}` : ''}`;
      const data = await apiGet<CatalogCourse[]>(url);
      setCatalog(data);
    } catch {
      // silently handle
    } finally {
      setLoadingCatalog(false);
    }
  }, [catalogSearch, catalogCategory]);

  useEffect(() => {
    void Promise.resolve().then(() => {
      void fetchMyEnrollments();
    });
  }, [fetchMyEnrollments]);

  useEffect(() => {
    if (activeTab === 'catalog') {
      void Promise.resolve().then(() => {
        void fetchCatalog();
      });
    }
  }, [activeTab, fetchCatalog]);

  // 3. Open Classroom
  const handleOpenClassroom = async (enrollmentId: string) => {
    setActiveEnrollmentId(enrollmentId);
    setLoadingClassroom(true);
    setActionFeedback(null);
    setAssignmentMessage(null);
    try {
      const data = await apiGet<ClassroomData>(`/lms/enrollments/${enrollmentId}`);
      setClassroomData(data);
      if (data.lessons && data.lessons.length > 0) {
        setActiveLesson(data.lessons[0]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to enter classroom.';
      setActionFeedback({ type: 'error', text: msg });
      setActiveEnrollmentId(null);
    } finally {
      setLoadingClassroom(false);
    }
  };

  // 4. Enroll in a course from catalog
  const handleEnroll = async (courseId: string) => {
    setEnrollingCourseId(courseId);
    setActionFeedback(null);
    try {
      await apiPost(`/lms/courses/${courseId}/enroll`, {});
      setActionFeedback({
        type: 'success',
        text: 'Successfully enrolled! You can now access your lessons in the classroom.',
      });
      await fetchMyEnrollments();
      setActiveTab('my_courses');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Enrollment failed.';
      setActionFeedback({ type: 'error', text: msg });
    } finally {
      setEnrollingCourseId(null);
    }
  };

  // 5. Mark Lesson Completed
  const handleMarkComplete = async (lessonId: string) => {
    if (!activeEnrollmentId) return;
    setUpdatingProgress(true);
    try {
      const updated = await apiPost<{
        progress_percent: number;
        completed_lesson_ids: string[];
        status: string;
        certificate_code?: string;
      }>(`/lms/enrollments/${activeEnrollmentId}/progress`, {
        completed_lesson_id: lessonId,
      });

      // Update classroom local state
      setClassroomData((prev) =>
        prev
          ? {
              ...prev,
              enrollment: {
                ...prev.enrollment,
                progress_percent: updated.progress_percent,
                completed_lesson_ids: updated.completed_lesson_ids,
                status: updated.status,
                certificate_code: updated.certificate_code || prev.enrollment.certificate_code,
              },
            }
          : null,
      );

      // Refresh enrollments list in background
      void fetchMyEnrollments();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not save progress.';
      setActionFeedback({ type: 'error', text: msg });
    } finally {
      setUpdatingProgress(false);
    }
  };

  // 6. Submit Assignment
  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEnrollmentId || !assignmentText.trim()) return;
    setSubmittingAssignment(true);
    setAssignmentMessage(null);
    try {
      await apiPost(`/lms/enrollments/${activeEnrollmentId}/assignment`, {
        submission_text: assignmentText.trim(),
      });
      setAssignmentMessage('Assignment submitted successfully! Your instructor will review it.');
      setAssignmentText('');
      // Reload classroom data to reflect submission
      const refreshed = await apiGet<ClassroomData>(`/lms/enrollments/${activeEnrollmentId}`);
      setClassroomData(refreshed);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit assignment.';
      setAssignmentMessage(`Error: ${msg}`);
    } finally {
      setSubmittingAssignment(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(20,168,0,0.07),_transparent_34%),linear-gradient(180deg,_#F7FBF5_0%,_#F8FAF7_420px)] text-[#17211B] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#DCE5DA]/80 bg-white/90 shadow-[0_8px_28px_rgba(23,33,27,0.05)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onReturnHome}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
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
                      Learner LMS
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Accredited Skill Training & Certified Courses
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void fetchMyEnrollments();
                  if (activeTab === 'catalog') void fetchCatalog();
                }}
                className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                title="Refresh"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs (Only visible when NOT inside classroom) */}
          {!activeEnrollmentId && (
            <nav aria-label="Learner workspace" className="flex items-center gap-2 overflow-x-auto border-t border-[#DCE5DA]/60 py-2">
              <button
                type="button"
                onClick={() => setActiveTab('my_courses')}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors ${
                  activeTab === 'my_courses'
                    ? 'border-[#108A00] bg-[#EFF8EC] text-[#0B6B00]'
                    : 'border-transparent text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>My Enrolled Courses</span>
                {myEnrollments.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#EFF8EC] text-[#108A00] font-bold">
                    {myEnrollments.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors ${
                  activeTab === 'catalog'
                    ? 'border-[#108A00] bg-[#EFF8EC] text-[#0B6B00]'
                    : 'border-transparent text-[#526057] hover:bg-[#F4F8F2] hover:text-[#17211B]'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Course Catalogue</span>
                {catalog.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-700 font-semibold">
                    {catalog.length}
                  </span>
                )}
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Global Feedback Banner */}
        {actionFeedback && (
          <div
            className={`mb-6 p-4 rounded-xl text-sm flex items-center justify-between gap-2.5 ${
              actionFeedback.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionFeedback.type === 'success' ? (
                <CheckCircle className="w-5 h-5 shrink-0 text-[#108A00]" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0" />
              )}
              <span>{actionFeedback.text}</span>
            </div>
            <button
              onClick={() => setActionFeedback(null)}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ------------------- CLASSROOM VIEW ------------------- */}
        {activeEnrollmentId && classroomData ? (
          <div className="space-y-6">
            {/* Classroom Header Bar */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveEnrollmentId(null);
                    setClassroomData(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to My Courses
                </button>
                <h1 className="text-xl font-bold text-gray-900">
                  {classroomData.enrollment.course_title}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mt-1">
                  <span>
                    Institution: <strong>{classroomData.enrollment.institution_name}</strong>
                  </span>
                  &bull;
                  <span>
                    Instructor: <strong>{classroomData.enrollment.instructor_name}</strong>
                  </span>
                </div>
              </div>

              {/* Progress & Certificate Badge */}
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-xs text-gray-500 font-semibold block">Your Progress</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="w-28 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-[#108A00] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${classroomData.enrollment.progress_percent}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-[#108A00]">
                      {classroomData.enrollment.progress_percent}%
                    </span>
                  </div>
                </div>

                {classroomData.enrollment.certificate_code && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[#108A00] text-xs font-bold">
                    <Award className="w-4 h-4" />
                    <span>Certified</span>
                  </div>
                )}
              </div>
            </div>

            {/* Instructor Feedback Notice if present */}
            {classroomData.enrollment.instructor_feedback && (
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-[#108A00] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#108A00] mb-0.5">Instructor Feedback</h4>
                  <p className="leading-relaxed">{classroomData.enrollment.instructor_feedback}</p>
                </div>
              </div>
            )}

            {/* Progress 100% Evaluation Notice if not yet certified */}
            {classroomData.enrollment.progress_percent === 100 && !classroomData.enrollment.certificate_code && (
              <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl p-5 shadow-xs">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-blue-950">Curriculum 100% Completed</h4>
                    <p className="text-xs text-blue-800 mt-1 leading-relaxed">
                      You have completed all syllabus modules. Your coursework and practical assignment submissions are queued for instructor evaluation. Official completion certificates require authorization from the institution and are issued separately following verification.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Certificate of Completion Showcase if certified */}
            {classroomData.enrollment.certificate_code && (
              <div className="bg-gradient-to-r from-emerald-900 to-[#108A00] text-white rounded-xl p-6 shadow-md">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6 text-emerald-200" />
                    </div>
                    <div>
                      <span className="text-xs uppercase tracking-wider text-emerald-200 font-semibold">
                        Accredited Certificate Awarded
                      </span>
                      <h3 className="text-lg font-bold">
                        Certificate Code: {classroomData.enrollment.certificate_code}
                      </h3>
                      <p className="text-xs text-emerald-100">
                        Awarded on{' '}
                        {classroomData.enrollment.certificate_issued_at
                          ? new Date(classroomData.enrollment.certificate_issued_at).toLocaleDateString()
                          : 'Recent'}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs font-medium bg-white/10 px-3 py-1.5 rounded-lg border border-white/20">
                    Verified by AllahDeen Global
                  </div>
                </div>
              </div>
            )}

            {/* Classroom Two-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Lesson Modules List */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm h-fit">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100 flex items-center justify-between">
                  <span>Curriculum Syllabus</span>
                  <span className="text-xs text-gray-500 font-normal">
                    {classroomData.lessons.length} Modules
                  </span>
                </h3>

                <div className="space-y-1.5">
                  {classroomData.lessons.map((lesson, idx) => {
                    const isCompleted = classroomData.enrollment.completed_lesson_ids?.includes(
                      lesson.id,
                    );
                    const isSelected = activeLesson?.id === lesson.id;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setActiveLesson(lesson)}
                        className={`w-full text-left p-3 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#EFF8EC] text-[#108A00] font-semibold border border-[#A6E897]'
                            : 'hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          {lesson.lesson_type === 'video' && (
                            <PlayCircle className="w-4 h-4 shrink-0 text-blue-600" />
                          )}
                          {lesson.lesson_type === 'pdf' && (
                            <FileText className="w-4 h-4 shrink-0 text-amber-600" />
                          )}
                          {lesson.lesson_type === 'assignment' && (
                            <ClipboardList className="w-4 h-4 shrink-0 text-purple-600" />
                          )}
                          {lesson.lesson_type === 'quiz' && (
                            <HelpCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                          )}

                          <span className="truncate">
                            {idx + 1}. {lesson.title}
                          </span>
                        </div>

                        {isCompleted && (
                          <CheckCircle2 className="w-4 h-4 text-[#108A00] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Active Lesson Content & Interactive Panel */}
              <div className="lg:col-span-2 space-y-6">
                {activeLesson ? (
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-6">
                    {/* Lesson Header */}
                    <div className="flex items-start justify-between border-b border-gray-100 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold uppercase bg-gray-100 text-gray-800">
                            {activeLesson.lesson_type}
                          </span>
                          {activeLesson.duration_minutes && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {activeLesson.duration_minutes} mins
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mt-1">
                          {activeLesson.title}
                        </h2>
                      </div>

                      {/* Mark Complete Button */}
                      <button
                        type="button"
                        disabled={
                          updatingProgress ||
                          classroomData.enrollment.completed_lesson_ids?.includes(activeLesson.id)
                        }
                        onClick={() => handleMarkComplete(activeLesson.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 ${
                          classroomData.enrollment.completed_lesson_ids?.includes(activeLesson.id)
                            ? 'bg-emerald-50 text-[#108A00] border border-emerald-200'
                            : 'bg-[#108A00] hover:bg-[#0d6e00] text-white shadow-sm'
                        }`}
                      >
                        {updatingProgress ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5" />
                        )}
                        {classroomData.enrollment.completed_lesson_ids?.includes(activeLesson.id)
                          ? 'Completed'
                          : 'Mark Completed'}
                      </button>
                    </div>

                    {/* Lesson Description */}
                    {activeLesson.description && (
                      <div className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                        {activeLesson.description}
                      </div>
                    )}

                    {/* Type-specific Lesson Body */}
                    {activeLesson.lesson_type === 'video' && (
                      <div className="space-y-4">
                        <div className="aspect-video bg-gray-950 rounded-xl overflow-hidden flex flex-col items-center justify-center text-white relative">
                          <Video className="w-16 h-16 text-emerald-400 mb-2 opacity-80" />
                          <span className="text-sm font-semibold">Interactive Video Lesson</span>
                          <span className="text-xs text-gray-400 mt-1">
                            {activeLesson.content_url || 'Video lesson stream initialized'}
                          </span>
                        </div>
                        {activeLesson.content_url && (
                          <div className="text-xs text-gray-500">
                            Resource stream:{' '}
                            <a
                              href={activeLesson.content_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#108A00] underline"
                            >
                              {activeLesson.content_url}
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {activeLesson.lesson_type === 'pdf' && (
                      <div className="p-8 border-2 border-dashed border-gray-200 rounded-xl text-center space-y-3">
                        <FileText className="w-12 h-12 text-amber-500 mx-auto" />
                        <h4 className="text-base font-bold text-gray-900">
                          Course Reading & Reference Material (PDF)
                        </h4>
                        <p className="text-xs text-gray-500 max-w-md mx-auto">
                          Study the official course documentation, workplace safety checklists, and technical reference guidelines.
                        </p>
                        {activeLesson.content_url && (
                          <a
                            href={activeLesson.content_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Open Document / PDF
                          </a>
                        )}
                      </div>
                    )}

                    {activeLesson.lesson_type === 'assignment' && (
                      <div className="space-y-4 border-t border-gray-100 pt-4">
                        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                          <ClipboardList className="w-4 h-4 text-purple-600" />
                          Submit Practical Assignment Response
                        </h3>

                        {assignmentMessage && (
                          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium">
                            {assignmentMessage}
                          </div>
                        )}

                        <form onSubmit={handleAssignmentSubmit} className="space-y-3">
                          <textarea
                            required
                            rows={4}
                            value={assignmentText}
                            onChange={(e) => setAssignmentText(e.target.value)}
                            placeholder="Type your assignment answers, practical summary, or project notes here..."
                            className="w-full text-xs p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                          />
                          <button
                            type="submit"
                            disabled={submittingAssignment || !assignmentText.trim()}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#108A00] hover:bg-[#0d6e00] text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                          >
                            {submittingAssignment ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            Upload / Submit Assignment
                          </button>
                        </form>

                        {classroomData.enrollment.assignment_submissions &&
                          classroomData.enrollment.assignment_submissions.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-gray-100">
                              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                Your Past Submissions (
                                {classroomData.enrollment.assignment_submissions.length})
                              </h4>
                              <div className="space-y-2 max-h-36 overflow-y-auto">
                                {classroomData.enrollment.assignment_submissions.map(
                                  (sub, idx) => (
                                    <div
                                      key={idx}
                                      className="p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-[11px]"
                                    >
                                      <span className="text-gray-400 block mb-0.5">
                                        {new Date(sub.submitted_at).toLocaleString()}
                                      </span>
                                      <p className="text-gray-800 whitespace-pre-wrap">{sub.text}</p>
                                    </div>
                                  ),
                                )}
                              </div>
                            </div>
                          )}
                      </div>
                    )}

                    {activeLesson.lesson_type === 'quiz' && (
                      <div className="space-y-4 border-t border-gray-100 pt-4">
                        <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-xs">
                          <h4 className="font-bold text-[#108A00] mb-1 flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4" />
                            Knowledge Check & Assessment Quiz
                          </h4>
                          <p className="text-gray-600">
                            Complete all module questions to test your proficiency. Once completed, your answers will be reviewed by the certified instructor.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
                    Select a module from the syllabus to begin learning.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : loadingClassroom ? (
          <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#108A00] mx-auto mb-3" />
            <p className="text-sm text-gray-600">Entering accredited classroom...</p>
          </div>
        ) : activeTab === 'my_courses' ? (
          /* ------------------- MY ENROLLED COURSES ------------------- */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">My Enrolled Courses</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Access your course materials, video lessons, lab assignments, and accredited certificates.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#108A00] hover:bg-[#0d6e00] text-white rounded-xl text-xs font-semibold transition-colors shadow-sm self-start sm:self-auto"
              >
                <GraduationCap className="w-4 h-4" />
                Browse Catalog
              </button>
            </div>

            {loadingEnrollments ? (
              <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#108A00] mx-auto mb-3" />
                <p className="text-sm text-gray-600">Loading your enrolled courses...</p>
              </div>
            ) : myEnrollments.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-gray-900">You are not enrolled in any courses</h3>
                <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
                  Browse our accredited vocational, technical, and language programs to enhance your overseas career opportunities.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#108A00] text-white rounded-lg text-xs font-semibold hover:bg-[#0d6e00]"
                >
                  Explore Course Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myEnrollments.map((enrollment) => (
                  <div
                    key={enrollment.enrollment_id}
                    className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {enrollment.course_category}
                        </span>
                        {enrollment.certificate_code ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#108A00]">
                            <Award className="w-3.5 h-3.5" />
                            Certified
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-gray-500">
                            {enrollment.delivery_mode}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-gray-900 line-clamp-2">
                        {enrollment.course_title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        By {enrollment.institution_name}
                      </p>

                      <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-600">
                        <div>
                          <span className="text-gray-400">Instructor:</span>{' '}
                          <span className="font-semibold text-gray-800">{enrollment.instructor_name}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Duration:</span> {enrollment.course_duration}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                          <span>Progress</span>
                          <span className="text-[#108A00]">{enrollment.progress_percent}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className="bg-[#108A00] h-2 rounded-full transition-all duration-300"
                            style={{ width: `${enrollment.progress_percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => handleOpenClassroom(enrollment.enrollment_id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#108A00] hover:bg-[#0d6e00] text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
                      >
                        <PlayCircle className="w-4 h-4" />
                        Open LMS Classroom
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ------------------- COURSE CATALOGUE ------------------- */
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Accredited Course Catalogue</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Enroll in certified courses offered by approved global and local training institutions.
                </p>
              </div>

              {/* Search & Filter */}
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search courses..."
                    className="w-full pl-9 pr-3.5 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
                  />
                </div>

                <select
                  value={catalogCategory}
                  onChange={(e) => setCatalogCategory(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#108A00]/20"
                >
                  <option value="all">All Categories</option>
                  <option value="Technical & Vocational">Technical & Vocational</option>
                  <option value="Language Proficiency">Language Proficiency</option>
                  <option value="Workplace Safety">Workplace Safety</option>
                  <option value="Hospitality & Culinary">Hospitality & Culinary</option>
                  <option value="Healthcare & Nursing">Healthcare & Nursing</option>
                </select>
              </div>
            </div>

            {loadingCatalog ? (
              <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#108A00] mx-auto mb-3" />
                <p className="text-sm text-gray-600">Loading accredited catalogue...</p>
              </div>
            ) : catalog.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-gray-900">No courses match your filter</h3>
                <p className="text-sm text-gray-500 mt-1">Try adjusting your search keywords or category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catalog.map((course) => {
                  const isEnrolled = myEnrollments.some((e) => e.course_id === course.id);
                  const isEnrolling = enrollingCourseId === course.id;

                  return (
                    <div
                      key={course.id}
                      className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {course.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {course.is_sample && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                Sample / Demo
                              </span>
                            )}
                            <span className="text-[11px] font-medium text-gray-500">
                              {course.delivery_mode}
                            </span>
                          </div>
                        </div>

                        <h3 className="text-base font-bold text-gray-900">{course.title}</h3>
                        {course.is_sample && (
                          <span className="text-[11px] font-semibold text-amber-700 block mt-0.5">
                            * Illustrative development sample for testing. Not a verified offering.
                          </span>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          By {course.institution_name} &bull; {course.institution_city}
                        </p>

                        <p className="text-xs text-gray-600 line-clamp-3 mt-3">
                          {course.description}
                        </p>

                        {/* Outcomes pills */}
                        {course.skill_outcomes && course.skill_outcomes.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {course.skill_outcomes.slice(0, 3).map((skill, sIdx) => (
                              <span
                                key={sIdx}
                                className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] rounded-md"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-4 pt-4 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                          <div>
                            <span className="text-gray-400">Duration:</span> {course.duration}
                          </div>
                          <div>
                            <span className="text-gray-400">Schedule:</span> {course.schedule}
                          </div>
                          <div>
                            <span className="text-gray-400">Fee Notice:</span>{' '}
                            <span className="font-semibold text-gray-800">{course.fee_information}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-gray-100">
                        {(() => {
                          if (isEnrolled) {
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  const found = myEnrollments.find((e) => e.course_id === course.id);
                                  if (found) handleOpenClassroom(found.enrollment_id);
                                }}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-50 text-[#108A00] border border-emerald-200 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Enrolled &bull; Open Classroom
                              </button>
                            );
                          }

                          if (course.is_sample) {
                            return (
                              <button
                                type="button"
                                disabled
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-100 text-gray-500 rounded-lg text-xs font-semibold cursor-not-allowed border border-gray-200"
                              >
                                Demo Course (Testing Only)
                              </button>
                            );
                          }

                          const feeLower = (course.fee_information || '').toLowerCase().trim();
                          const isPaidCourse =
                            Boolean(course.is_paid) ||
                            (!feeLower.includes('free') &&
                              !feeLower.includes('sponsored') &&
                              !feeLower.includes('grant') &&
                              !feeLower.includes('scholarship') &&
                              feeLower !== '');

                          if (isPaidCourse) {
                            return (
                              <button
                                type="button"
                                onClick={() => setContactModalCourse(course)}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-colors"
                              >
                                <span>Fee Required &bull; Contact Institution</span>
                              </button>
                            );
                          }

                          return (
                            <button
                              type="button"
                              disabled={isEnrolling}
                              onClick={() => handleEnroll(course.id)}
                              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#108A00] hover:bg-[#0d6e00] text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 shadow-sm"
                            >
                              {isEnrolling ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <GraduationCap className="w-4 h-4" />
                              )}
                              Enroll in Free/Sponsored Course
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {/* Contact Institution for Paid Course Modal */}
        {contactModalCourse && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold text-gray-900">
                  Course Admission & Fee Notice
                </h3>
                <button
                  type="button"
                  onClick={() => setContactModalCourse(null)}
                  className="text-gray-400 hover:text-gray-600 p-1 text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 leading-relaxed">
                <strong>Payment Notice:</strong> Online fee payment processing for paid courses is currently pending payment provider integration. Direct online self-enrollment is paused to ensure safe fee handling.
              </div>

              <div className="space-y-2 text-xs text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div>
                  <span className="text-gray-500 block">Course Title:</span>
                  <strong className="text-gray-900 text-sm">{contactModalCourse.title}</strong>
                </div>
                <div>
                  <span className="text-gray-500 block">Institution / Provider:</span>
                  <span className="font-semibold text-gray-800">{contactModalCourse.institution_name}</span> ({contactModalCourse.institution_city}, {contactModalCourse.institution_country})
                </div>
                <div>
                  <span className="text-gray-500 block">Stated Fee Information:</span>
                  <span className="font-semibold text-gray-900">{contactModalCourse.fee_information}</span>
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">
                To arrange admissions, verify subsidy eligibility, or complete fee payment, please contact the institution admissions desk directly.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setContactModalCourse(null)}
                  className="w-full py-2.5 bg-gray-900 text-white text-xs font-semibold rounded-xl hover:bg-gray-800 transition-colors"
                >
                  Understood &bull; Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
