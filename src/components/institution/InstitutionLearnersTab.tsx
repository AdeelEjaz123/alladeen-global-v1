import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { apiGet, apiPost } from '../../lib/api';
import type { InstitutionCourse, EnrolledLearnerRecord } from './institutionTypes';
import {
  Users,
  Search,
  Award,
  CheckCircle,
  FileText,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  GraduationCap
} from 'lucide-react';

interface InstitutionLearnersTabProps {
  courses: InstitutionCourse[];
  onRefreshCourses: () => void;
}

export const InstitutionLearnersTab: React.FC<InstitutionLearnersTabProps> = ({
  courses,
  onRefreshCourses,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [learners, setLearners] = useState<EnrolledLearnerRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Search & filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Selected learner for detail / review modal
  const [selectedLearner, setSelectedLearner] = useState<EnrolledLearnerRecord | null>(null);
  const [feedbackInput, setFeedbackInput] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewMessage, setReviewMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Set initial selected course
  useEffect(() => {
    if (courses.length > 0 && !selectedCourseId) {
      void Promise.resolve().then(() => {
        setSelectedCourseId(courses[0].id);
      });
    }
  }, [courses, selectedCourseId]);

  const fetchLearners = useCallback(async (courseId: string) => {
    if (!courseId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<EnrolledLearnerRecord[]>(`/institution/courses/${courseId}/enrollments`);
      setLearners(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load course enrollments.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      void Promise.resolve().then(() => {
        void fetchLearners(selectedCourseId);
      });
    }
  }, [selectedCourseId, fetchLearners]);

  const activeCourse = courses.find((c) => c.id === selectedCourseId);

  const filteredLearners = useMemo(() => {
    return learners.filter((learner) => {
      const matchesSearch =
        learner.learner_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        learner.learner_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (learner.certificate_code && learner.certificate_code.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === 'all' ? true : learner.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [learners, searchQuery, statusFilter]);

  const openReviewModal = (learner: EnrolledLearnerRecord) => {
    setSelectedLearner(learner);
    setFeedbackInput(learner.instructor_feedback || '');
    setReviewMessage(null);
  };

  const handleReviewSubmit = async (awardCert: boolean) => {
    if (!selectedLearner) return;
    setIsSubmittingReview(true);
    setReviewMessage(null);

    try {
      await apiPost(`/institution/enrollments/${selectedLearner.enrollment_id}/review`, {
        feedback: feedbackInput.trim() || undefined,
        award_certificate: awardCert,
      });

      setReviewMessage({
        type: 'success',
        text: awardCert
          ? 'Certificate successfully awarded and feedback saved!'
          : 'Instructor feedback successfully saved.',
      });

      // Refresh enrollments
      if (selectedCourseId) {
        await fetchLearners(selectedCourseId);
      }
      onRefreshCourses();

      // Update current selected learner local state
      setSelectedLearner((prev) =>
        prev
          ? {
              ...prev,
              instructor_feedback: feedbackInput.trim() || prev.instructor_feedback,
              status: awardCert ? 'completed' : prev.status,
              certificate_code: awardCert
                ? `CERT-${prev.enrollment_id.substring(0, 6).toUpperCase()}`
                : prev.certificate_code,
              certificate_issued_at: awardCert ? new Date().toISOString() : prev.certificate_issued_at,
            }
          : null,
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit review.';
      setReviewMessage({ type: 'error', text: msg });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Course Selection & Controls */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#108A00]" />
              Enrolled Learners & LMS Records
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Track attendance, inspect assignment submissions, quiz scores, and award accredited certificates.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00] font-medium text-gray-800"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title} ({course.status})
                </option>
              ))}
            </select>

            <button
              onClick={() => selectedCourseId && fetchLearners(selectedCourseId)}
              disabled={loading || !selectedCourseId}
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
              title="Refresh roster"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {activeCourse && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-6 text-sm text-gray-600">
            <div>
              <span className="text-gray-500">Instructor:</span>{' '}
              <strong className="text-gray-800">{activeCourse.instructor_name}</strong>
            </div>
            <div>
              <span className="text-gray-500">Schedule:</span>{' '}
              <span className="text-gray-800">{activeCourse.schedule}</span>
            </div>
            <div>
              <span className="text-gray-500">Mode:</span>{' '}
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                {activeCourse.delivery_mode}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Enrolled:</span>{' '}
              <strong className="text-gray-900">{learners.length}</strong> / {activeCourse.capacity} seats
            </div>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search learners by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#108A00]/20"
          >
            <option value="all">All Statuses</option>
            <option value="enrolled">Enrolled</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
          </select>
        </div>
      </div>

      {/* Learner Roster List */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#108A00] mx-auto mb-3" />
          <p className="text-sm text-gray-600">Loading enrolled learners...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      ) : filteredLearners.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-gray-900">No learners found</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
            {learners.length === 0
              ? 'No candidates are enrolled in this course yet. Once learners join from the catalog, they will appear here.'
              : 'No learners match your search or filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-700 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Learner</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Progress</th>
                  <th className="px-6 py-3.5">Assignments</th>
                  <th className="px-6 py-3.5">Certificate</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLearners.map((learner) => {
                  const submissionsCount = learner.assignment_submissions?.length || 0;
                  const hasCertificate = Boolean(learner.certificate_code);

                  return (
                    <tr key={learner.enrollment_id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-emerald-100 text-[#108A00] flex items-center justify-center font-bold text-sm shrink-0">
                            {learner.learner_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{learner.learner_name}</div>
                            <div className="text-xs text-gray-500">{learner.learner_email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            learner.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : learner.status === 'in_progress'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : learner.status === 'enrolled'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {learner.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-36">
                          <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                            <span>{learner.progress_percent}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-[#108A00] h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${learner.progress_percent}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs">
                        <span className="font-medium text-gray-900">{submissionsCount}</span> submitted
                      </td>
                      <td className="px-6 py-4">
                        {hasCertificate ? (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-[#108A00]">
                            <Award className="w-4 h-4 shrink-0" />
                            <span className="truncate max-w-[120px] font-mono">{learner.certificate_code}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Not issued</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => openReviewModal(learner)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-emerald-50 hover:text-[#108A00] hover:border-emerald-300 transition-colors"
                        >
                          Review & Feedback
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Learner Detail & Review Modal */}
      {selectedLearner && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-gray-100 space-y-6 my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Learner Record: {selectedLearner.learner_name}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Enrolled on {new Date(selectedLearner.enrolled_at).toLocaleDateString()} &bull;{' '}
                  {selectedLearner.learner_email}
                </p>
              </div>
              <button
                onClick={() => setSelectedLearner(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            {/* Notification */}
            {reviewMessage && (
              <div
                className={`p-4 rounded-xl text-sm flex items-center gap-2 ${
                  reviewMessage.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}
              >
                {reviewMessage.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 shrink-0 text-[#108A00]" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{reviewMessage.text}</span>
              </div>
            )}

            {/* Progress & Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-xs text-gray-500 font-medium">LMS Progress</span>
                <p className="text-lg font-bold text-gray-900 mt-0.5">
                  {selectedLearner.progress_percent}%
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-xs text-gray-500 font-medium">Attendance Records</span>
                <p className="text-lg font-bold text-gray-900 mt-0.5">
                  {selectedLearner.attendance_records?.length || 0} sessions
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 col-span-2 sm:col-span-1">
                <span className="text-xs text-gray-500 font-medium">Certificate</span>
                <p className="text-xs font-mono font-semibold text-[#108A00] mt-1.5 truncate">
                  {selectedLearner.certificate_code || 'None'}
                </p>
              </div>
            </div>

            {/* Assignment Submissions */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#108A00]" />
                Assignment Submissions ({selectedLearner.assignment_submissions?.length || 0})
              </h4>
              {(!selectedLearner.assignment_submissions ||
                selectedLearner.assignment_submissions.length === 0) ? (
                <p className="text-xs text-gray-500 italic p-3 bg-gray-50 rounded-lg">
                  No submissions uploaded by this candidate yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedLearner.assignment_submissions.map((sub, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs space-y-1"
                    >
                      <div className="flex justify-between text-gray-500">
                        <span className="font-semibold text-gray-700">Submission #{idx + 1}</span>
                        <span>{new Date(sub.submitted_at).toLocaleString()}</span>
                      </div>
                      <p className="text-gray-800 whitespace-pre-wrap">{sub.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instructor Feedback Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                Instructor Feedback & Assessment Notes
              </label>
              <textarea
                value={feedbackInput}
                onChange={(e) => setFeedbackInput(e.target.value)}
                rows={3}
                placeholder="Provide constructive feedback, notes on practical work, or exam readiness..."
                className="w-full text-sm border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#108A00]/20 focus:border-[#108A00]"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setSelectedLearner(null)}
                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={isSubmittingReview}
                  onClick={() => handleReviewSubmit(false)}
                  className="flex-1 sm:flex-none px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  Save Feedback Only
                </button>

                <button
                  type="button"
                  disabled={isSubmittingReview || Boolean(selectedLearner.certificate_code)}
                  onClick={() => handleReviewSubmit(true)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2 bg-[#108A00] hover:bg-[#0d6e00] text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 shadow-sm"
                >
                  {isSubmittingReview ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Award className="w-4 h-4" />
                  )}
                  {selectedLearner.certificate_code ? 'Certificate Awarded' : 'Award Completion Certificate'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
