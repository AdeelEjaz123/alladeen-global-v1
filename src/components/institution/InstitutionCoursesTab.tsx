import { useState, useId } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Edit3,
  X,
  Users,
  MapPin,
  ShieldAlert,
  Send,
  Video,
  FileText,
  HelpCircle,
} from 'lucide-react';
import type { CourseLesson, InstitutionCourse } from './institutionTypes';
import { apiGet, apiSend } from '../../lib/api';

type InstitutionCoursesTabProps = {
  courses: InstitutionCourse[];
  isLoading: boolean;
  onRefresh: () => void;
  onViewCourseLearners: (courseId: string) => void;
  isCreateModalOpen: boolean;
  onCloseCreateModal: () => void;
  onOpenCreateModal: () => void;
};

export default function InstitutionCoursesTab({
  courses,
  isLoading,
  onRefresh,
  onViewCourseLearners,
  isCreateModalOpen,
  onCloseCreateModal,
  onOpenCreateModal,
}: InstitutionCoursesTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'pending_approval' | 'draft' | 'closed'>('all');
  const [editingCourse, setEditingCourse] = useState<InstitutionCourse | null>(null);

  // Lesson Management Modal
  const [managingLessonsCourse, setManagingLessonsCourse] = useState<InstitutionCourse | null>(null);
  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [isLoadingLessons, setIsLoadingLessons] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonType, setNewLessonType] = useState<'video' | 'pdf' | 'assignment' | 'quiz'>('video');
  const [newLessonUrl, setNewLessonUrl] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('45');
  const [newLessonDesc, setNewLessonDesc] = useState('');
  const [isAddingLesson, setIsAddingLesson] = useState(false);

  // Form IDs for accessibility
  const titleId = useId();
  const categoryId = useId();
  const descriptionId = useId();
  const skillsId = useId();
  const durationId = useId();
  const instructorId = useId();
  const scheduleId = useId();
  const modeId = useId();
  const locationId = useId();
  const feeId = useId();
  const eligibilityId = useId();
  const capacityId = useId();
  const startDateId = useId();
  const certInfoId = useId();

  // Course Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [skillOutcomesStr, setSkillOutcomesStr] = useState('');
  const [duration, setDuration] = useState('');
  const [instructorName, setInstructorName] = useState('');
  const [schedule, setSchedule] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<'Online' | 'Physical' | 'Hybrid'>('Hybrid');
  const [location, setLocation] = useState('');
  const [feeInformation, setFeeInformation] = useState('Tuition details provided upon registration');
  const [eligibility, setEligibility] = useState('');
  const [capacity, setCapacity] = useState('30');
  const [startDate, setStartDate] = useState('');
  const [certificateInfo, setCertificateInfo] = useState('Accredited Certificate upon completion');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setCategory('');
    setDescription('');
    setSkillOutcomesStr('');
    setDuration('');
    setInstructorName('');
    setSchedule('');
    setDeliveryMode('Hybrid');
    setLocation('');
    setFeeInformation('Tuition details provided upon registration');
    setEligibility('');
    setCapacity('30');
    setStartDate('');
    setCertificateInfo('Accredited Certificate upon completion');
    setFormError(null);
  };

  const startEditCourse = (course: InstitutionCourse) => {
    setEditingCourse(course);
    setTitle(course.title);
    setCategory(course.category);
    setDescription(course.description);
    setSkillOutcomesStr(course.skill_outcomes ? course.skill_outcomes.join(', ') : '');
    setDuration(course.duration);
    setInstructorName(course.instructor_name);
    setSchedule(course.schedule);
    setDeliveryMode(course.delivery_mode);
    setLocation(course.location || '');
    setFeeInformation(course.fee_information);
    setEligibility(course.eligibility || '');
    setCapacity(String(course.capacity || 30));
    setStartDate(course.start_date || '');
    setCertificateInfo(course.certificate_info);
    setFormError(null);
  };

  const handleSaveCourse = async (status: 'draft' | 'pending_approval') => {
    if (!title.trim() || !category.trim() || !description.trim() || !instructorName.trim() || !duration.trim()) {
      setFormError('Please fill in Course Title, Category, Instructor, Duration, and Description.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const skill_outcomes = skillOutcomesStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      skill_outcomes,
      duration: duration.trim(),
      instructor_name: instructorName.trim(),
      schedule: schedule.trim() || 'Schedule flexible upon batch start',
      delivery_mode: deliveryMode,
      location: location.trim() || undefined,
      fee_information: feeInformation.trim(),
      eligibility: eligibility.trim() || undefined,
      capacity: parseInt(capacity, 10) || 30,
      start_date: startDate.trim() || undefined,
      certificate_info: certificateInfo.trim(),
      status,
    };

    try {
      if (editingCourse) {
        await apiSend(`/institution/courses/${editingCourse.id}`, 'PUT', payload);
      } else {
        await apiSend('/institution/courses', 'POST', payload);
      }
      onRefresh();
      closeModal();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Could not save course.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openLessonsModal = async (course: InstitutionCourse) => {
    setManagingLessonsCourse(course);
    setIsLoadingLessons(true);
    try {
      const res = await apiGet<InstitutionCourse & { lessons: CourseLesson[] }>(
        `/institution/courses/${course.id}`
      );
      setLessons(res.lessons || []);
    } catch {
      // handled
    } finally {
      setIsLoadingLessons(false);
    }
  };

  const closeLessonsModal = () => {
    setManagingLessonsCourse(null);
    setLessons([]);
    setNewLessonTitle('');
    setNewLessonUrl('');
  };

  const handleAddLesson = async () => {
    if (!managingLessonsCourse || !newLessonTitle.trim()) return;

    setIsAddingLesson(true);
    try {
      const payload = {
        lesson_order: lessons.length + 1,
        title: newLessonTitle.trim(),
        lesson_type: newLessonType,
        content_url: newLessonUrl.trim() || undefined,
        duration_minutes: parseInt(newLessonDuration, 10) || 45,
        description: newLessonDesc.trim() || undefined,
      };

      const added = await apiSend<CourseLesson>(
        `/institution/courses/${managingLessonsCourse.id}/lessons`,
        'POST',
        payload
      );
      setLessons((prev) => [...prev, added]);
      setNewLessonTitle('');
      setNewLessonUrl('');
      setNewLessonDesc('');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to add lesson.');
    } finally {
      setIsAddingLesson(false);
    }
  };

  const closeModal = () => {
    setEditingCourse(null);
    onCloseCreateModal();
    resetForm();
  };

  const filteredCourses = courses.filter((c) => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(term);
      const matchCat = c.category.toLowerCase().includes(term);
      const matchInst = c.instructor_name.toLowerCase().includes(term);
      return matchTitle || matchCat || matchInst;
    }
    return true;
  });

  const getStatusBadge = (status: InstitutionCourse['status']) => {
    switch (status) {
      case 'published':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={12} /> Published / Active
          </span>
        );
      case 'pending_approval':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={12} /> Pending Moderation
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle size={12} /> Moderation Rejected
          </span>
        );
      case 'closed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
            Closed
          </span>
        );
      case 'draft':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-[#526057] border border-gray-300">
            Draft
          </span>
        );
    }
  };

  const isModalOpen = isCreateModalOpen || editingCourse !== null;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17211B]">Vocational Courses &amp; Modules</h2>
          <p className="text-xs text-[#526057]">
            Create accredited syllabi, manage lesson modules, and submit for Admin marketplace verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#526057]" />
            <input
              type="text"
              placeholder="Search your courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] w-48 sm:w-60"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="py-1.5 px-3 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="pending_approval">Pending Moderation</option>
            <option value="draft">Drafts</option>
            <option value="closed">Closed</option>
          </select>

          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
          >
            <Plus size={14} /> Add Course
          </button>
        </div>
      </div>

      {/* Courses List */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-[#526057]">Loading courses...</div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-white border border-[#DCE5DA] rounded-2xl p-10 text-center shadow-sm">
          <BookOpen size={32} className="mx-auto text-[#526057]/40 mb-3" />
          <h3 className="text-sm font-bold text-[#17211B] mb-1">No courses found</h3>
          <p className="text-xs text-[#526057] max-w-md mx-auto mb-4">
            {searchTerm || statusFilter !== 'all'
              ? 'No courses match your selected search or filter. Try clearing filters.'
              : 'You have not added any vocational courses yet. Click "Add Course" to create your first curriculum.'}
          </p>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
          >
            <Plus size={14} /> Create First Course
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white border border-[#DCE5DA] rounded-2xl p-5 hover:border-[#108A00] transition-all shadow-sm"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#17211B]">{course.title}</h3>
                    {getStatusBadge(course.status)}
                    <span className="text-[11px] font-semibold text-[#108A00] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {course.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526057]">
                    <div>
                      Instructor: <strong>{course.instructor_name}</strong>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      <span>{course.duration}</span>
                    </div>
                    <div>
                      Mode: <strong>{course.delivery_mode}</strong>
                    </div>
                    {course.location && (
                      <div className="flex items-center gap-1">
                        <MapPin size={12} />
                        <span>{course.location}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-[#526057] line-clamp-2 leading-relaxed">{course.description}</p>

                  {course.moderation_note && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-1.5">
                      <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-600" />
                      <span>
                        <strong>Moderation Note:</strong> {course.moderation_note}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Action Box */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openLessonsModal(course)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DCE5DA] hover:bg-[#F8FAF7] text-xs font-semibold text-[#17211B] transition-colors"
                  >
                    <Video size={13} className="text-[#108A00]" /> LMS Lessons ({course.lessons_count})
                  </button>

                  <button
                    type="button"
                    onClick={() => onViewCourseLearners(course.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFF8EC] hover:bg-[#DCE5DA] text-[#108A00] text-xs font-bold transition-colors"
                  >
                    <Users size={14} /> Learners ({course.enrolled_count})
                  </button>

                  <button
                    type="button"
                    onClick={() => startEditCourse(course)}
                    className="p-2 rounded-xl border border-[#DCE5DA] hover:bg-[#F8FAF7] text-[#526057] transition-colors"
                    title="Edit Course"
                    aria-label="Edit Course"
                  >
                    <Edit3 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT COURSE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#DCE5DA] flex items-center justify-between bg-[#F8FAF7]">
              <div>
                <h3 className="text-base font-bold text-[#17211B]">
                  {editingCourse ? `Edit Course: ${editingCourse.title}` : 'Add New Vocational Course'}
                </h3>
                <p className="text-xs text-[#526057]">
                  Configure curriculum outcomes, instructional format, and submit for Admin accreditation review.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs text-[#17211B]">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              {editingCourse?.status === 'published' && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    <strong>Moderation Safeguard:</strong> Modifying title, fee, or schedule of a published course
                    reverts it to <strong>Pending Moderation</strong> so administrators can re-verify curriculum terms.
                  </span>
                </div>
              )}

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={titleId} className="block text-xs font-bold mb-1">
                    Course Title <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    id={titleId}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Certified 6G High-Pressure Pipe Welding"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={categoryId} className="block text-xs font-bold mb-1">
                    Category / Trade <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    id={categoryId}
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Metal & Fabrication"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Instructor & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={instructorId} className="block text-xs font-bold mb-1">
                    Instructor Name / Lead Faculty <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    id={instructorId}
                    type="text"
                    value={instructorName}
                    onChange={(e) => setInstructorName(e.target.value)}
                    placeholder="e.g. Engr. Tariq Mehmood"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={durationId} className="block text-xs font-bold mb-1">
                    Duration &amp; Total Hours <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    id={durationId}
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 6 Weeks (60 Hours)"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Mode, Schedule & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor={modeId} className="block text-xs font-bold mb-1">Delivery Mode:</label>
                  <select
                    id={modeId}
                    value={deliveryMode}
                    onChange={(e) => setDeliveryMode(e.target.value as typeof deliveryMode)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  >
                    <option value="Hybrid">Hybrid (Online + Lab)</option>
                    <option value="Physical">Physical / Hands-on Lab</option>
                    <option value="Online">Online Self-Paced</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={scheduleId} className="block text-xs font-bold mb-1">Schedule:</label>
                  <input
                    id={scheduleId}
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="e.g. Mon & Wed • 6 PM - 9 PM"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={locationId} className="block text-xs font-bold mb-1">Workshop / Lab Location:</label>
                  <input
                    id={locationId}
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Lahore Technical Center"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Fee Information & Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={feeId} className="block text-xs font-bold mb-1">Fee &amp; Sponsorship Terms:</label>
                  <input
                    id={feeId}
                    type="text"
                    value={feeInformation}
                    onChange={(e) => setFeeInformation(e.target.value)}
                    placeholder="e.g. Fully Sponsored via Industry Grant"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={capacityId} className="block text-xs font-bold mb-1">Cohort Capacity:</label>
                  <input
                    id={capacityId}
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Skill Outcomes & Eligibility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={skillsId} className="block text-xs font-bold mb-1">Skill Outcomes (comma separated):</label>
                  <input
                    id={skillsId}
                    type="text"
                    value={skillOutcomesStr}
                    onChange={(e) => setSkillOutcomesStr(e.target.value)}
                    placeholder="e.g. 6G TIG Welding, ASME Section IX"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={eligibilityId} className="block text-xs font-bold mb-1">Learner Eligibility:</label>
                  <input
                    id={eligibilityId}
                    type="text"
                    value={eligibility}
                    onChange={(e) => setEligibility(e.target.value)}
                    placeholder="e.g. Welders with 1+ years experience"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor={descriptionId} className="block text-xs font-bold mb-1">
                  Full Course Description <span className="text-rose-500">*</span>:
                </label>
                <textarea
                  id={descriptionId}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail curriculum objectives, trade standards, laboratory procedures, and industrial applications..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] resize-none"
                />
              </div>

              {/* Certificate Information & Start Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={certInfoId} className="block text-xs font-bold mb-1">Certificate Award Details:</label>
                  <input
                    id={certInfoId}
                    type="text"
                    value={certificateInfo}
                    onChange={(e) => setCertificateInfo(e.target.value)}
                    placeholder="e.g. ASME Section IX Certified 6G Welder Badge"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={startDateId} className="block text-xs font-bold mb-1">Batch Start Date:</label>
                  <input
                    id={startDateId}
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#DCE5DA] bg-[#F8FAF7] flex items-center justify-between">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSaveCourse('draft')}
                  className="px-4 py-2 rounded-xl border border-[#DCE5DA] bg-white hover:bg-gray-100 text-[#17211B] text-xs font-bold transition-all shadow-xs"
                >
                  Save as Draft
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSaveCourse('pending_approval')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
                >
                  <Send size={13} /> {isSubmitting ? 'Submitting...' : 'Submit for Moderation'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LESSONS MANAGEMENT MODAL */}
      {managingLessonsCourse && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-[#DCE5DA] flex items-center justify-between bg-[#F8FAF7]">
              <div>
                <h3 className="text-base font-bold text-[#17211B]">
                  LMS Lesson Modules: {managingLessonsCourse.title}
                </h3>
                <p className="text-xs text-[#526057]">
                  Add video lectures, technical PDF readings, laboratory assignments, and knowledge quizzes.
                </p>
              </div>
              <button
                type="button"
                onClick={closeLessonsModal}
                className="w-8 h-8 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#17211B]">
              {/* Existing Lessons List */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#526057]">
                  Course Curriculum ({lessons.length} Modules)
                </h4>

                {isLoadingLessons ? (
                  <div className="py-6 text-center text-[#526057]">Loading curriculum lessons...</div>
                ) : lessons.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#F8FAF7] border border-[#DCE5DA] text-center text-[#526057]">
                    No lessons created yet. Use the form below to add the first module.
                  </div>
                ) : (
                  <div className="divide-y divide-[#DCE5DA] border border-[#DCE5DA] rounded-xl overflow-hidden bg-white">
                    {lessons.map((lesson) => (
                      <div key={lesson.id} className="p-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-[#EFF8EC] text-[#108A00] font-bold text-[11px] flex items-center justify-center shrink-0">
                            {lesson.lesson_order}
                          </span>
                          <div>
                            <div className="font-semibold text-[#17211B] flex items-center gap-1.5">
                              {lesson.lesson_type === 'video' && <Video size={13} className="text-[#108A00]" />}
                              {lesson.lesson_type === 'pdf' && <FileText size={13} className="text-blue-600" />}
                              {lesson.lesson_type === 'assignment' && <Edit3 size={13} className="text-amber-600" />}
                              {lesson.lesson_type === 'quiz' && <HelpCircle size={13} className="text-purple-600" />}
                              <span>{lesson.title}</span>
                            </div>
                            <div className="text-[10px] text-[#526057] capitalize">
                              {lesson.lesson_type} module &bull; {lesson.duration_minutes || 45} mins
                            </div>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-[#526057]">
                          Active Module
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add New Lesson Form */}
              <div className="p-4 rounded-xl bg-[#F8FAF7] border border-[#DCE5DA] space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#17211B] flex items-center gap-1.5">
                  <Plus size={14} className="text-[#108A00]" /> Add New Lesson Module
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Lesson Title:</label>
                    <input
                      type="text"
                      value={newLessonTitle}
                      onChange={(e) => setNewLessonTitle(e.target.value)}
                      placeholder="e.g. Safety Lockout Protocols"
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Module Type:</label>
                    <select
                      value={newLessonType}
                      onChange={(e) => setNewLessonType(e.target.value as typeof newLessonType)}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                    >
                      <option value="video">Video Lecture</option>
                      <option value="pdf">Technical PDF Document</option>
                      <option value="assignment">Practical Lab Assignment</option>
                      <option value="quiz">Trade Knowledge Quiz</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Resource URL (Video / Document):</label>
                    <input
                      type="text"
                      value={newLessonUrl}
                      onChange={(e) => setNewLessonUrl(e.target.value)}
                      placeholder="https://example.com/video-or-doc"
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Estimated Duration (Minutes):</label>
                    <input
                      type="number"
                      min="5"
                      value={newLessonDuration}
                      onChange={(e) => setNewLessonDuration(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold mb-1">Lesson Instructions / Synopsis:</label>
                  <textarea
                    rows={2}
                    value={newLessonDesc}
                    onChange={(e) => setNewLessonDesc(e.target.value)}
                    placeholder="Provide overview of key concepts, required tools, and assignment deliverables..."
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] resize-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={isAddingLesson || !newLessonTitle.trim()}
                    onClick={handleAddLesson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] disabled:bg-gray-300 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    <Plus size={13} /> {isAddingLesson ? 'Adding...' : 'Add Module'}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#DCE5DA] bg-[#F8FAF7] flex justify-end">
              <button
                type="button"
                onClick={closeLessonsModal}
                className="px-4 py-2 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
