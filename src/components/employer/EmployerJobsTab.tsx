import { useState, useId } from 'react';
import {
  Briefcase,
  Search,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Edit3,
  Archive,
  X,
  Users,
  MapPin,
  DollarSign,
  ShieldAlert,
  Send,
} from 'lucide-react';
import type { EmployerJob } from './employerTypes';
import { apiSend } from '../../lib/api';

type EmployerJobsTabProps = {
  jobs: EmployerJob[];
  isLoading: boolean;
  onRefresh: () => void;
  onViewJobApplicants: (jobId: string) => void;
  isCreateModalOpen: boolean;
  onCloseCreateModal: () => void;
  onOpenCreateModal: () => void;
};

export default function EmployerJobsTab({
  jobs,
  isLoading,
  onRefresh,
  onViewJobApplicants,
  isCreateModalOpen,
  onCloseCreateModal,
  onOpenCreateModal,
}: EmployerJobsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'pending_approval' | 'draft' | 'closed'>('all');
  const [editingJob, setEditingJob] = useState<EmployerJob | null>(null);

  // Form IDs for accessibility
  const titleId = useId();
  const categoryId = useId();
  const industryId = useId();
  const locationId = useId();
  const vacanciesId = useId();
  const employmentTypeId = useId();
  const scheduleId = useId();
  const salaryId = useId();
  const requirementsId = useId();
  const skillsId = useId();
  const benefitsId = useId();
  const descriptionId = useId();
  const screeningQId = useId();

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [vacancies, setVacancies] = useState('1');
  const [employmentType, setEmploymentType] = useState('Full-Time • Onsite');
  const [schedule, setSchedule] = useState('Standard Shift');
  const [salary, setSalary] = useState('');
  const [candidateRequirements, setCandidateRequirements] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [benefitsStr, setBenefitsStr] = useState('');
  const [description, setDescription] = useState('');
  const [screeningQuestion, setScreeningQuestion] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setCategory('');
    setIndustry('');
    setLocation('');
    setVacancies('1');
    setEmploymentType('Full-Time • Onsite');
    setSchedule('Standard Shift');
    setSalary('');
    setCandidateRequirements('');
    setSkillsStr('');
    setBenefitsStr('');
    setDescription('');
    setScreeningQuestion('');
    setFormError(null);
  };

  const startEditJob = (job: EmployerJob) => {
    setEditingJob(job);
    setTitle(job.title);
    setCategory(job.category || '');
    setIndustry(job.industry || '');
    setLocation(job.location);
    setVacancies(String(job.vacancies || 1));
    setEmploymentType(job.employment_type || job.work_type || 'Full-Time • Onsite');
    setSchedule(job.schedule || 'Standard Shift');
    setSalary(job.salary || job.compensation || '');
    setCandidateRequirements(job.candidate_requirements || job.experience_required || '');
    setSkillsStr(job.skills ? job.skills.join(', ') : '');
    setBenefitsStr(job.benefits ? job.benefits.join(', ') : '');
    setDescription(job.description);
    setScreeningQuestion(Array.isArray(job.screening_questions) && job.screening_questions[0] ? String(job.screening_questions[0]) : '');
    setFormError(null);
  };

  const handleSaveJob = async (action: 'draft' | 'pending_approval') => {
    if (!title.trim() || !location.trim() || !salary.trim() || !description.trim()) {
      setFormError('Please fill in Title, Location, Salary, and Job Description.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const skills = skillsStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const benefits = benefitsStr
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);
    const screening_questions = screeningQuestion.trim() ? [screeningQuestion.trim()] : [];

    const payload = {
      title: title.trim(),
      category: category.trim() || undefined,
      industry: industry.trim() || undefined,
      location: location.trim(),
      vacancies: parseInt(vacancies, 10) || 1,
      candidate_requirements: candidateRequirements.trim() || undefined,
      employment_type: employmentType.trim(),
      schedule: schedule.trim() || undefined,
      salary: salary.trim(),
      skills,
      benefits,
      description: description.trim(),
      screening_questions,
      status: action,
    };

    try {
      if (editingJob) {
        await apiSend(`/employer/jobs/${editingJob.id}`, 'PUT', payload);
      } else {
        await apiSend('/employer/jobs', 'POST', payload);
      }
      onRefresh();
      closeModal();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Could not save job.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to close and archive this job posting? Candidates will no longer be able to apply.')) {
      return;
    }
    try {
      await apiSend(`/employer/jobs/${jobId}`, 'DELETE');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to close job.');
    }
  };

  const closeModal = () => {
    setEditingJob(null);
    onCloseCreateModal();
    resetForm();
  };

  const filteredJobs = jobs.filter((j) => {
    if (statusFilter !== 'all' && j.status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchTitle = j.title.toLowerCase().includes(term);
      const matchLoc = j.location.toLowerCase().includes(term);
      const matchCat = j.category ? j.category.toLowerCase().includes(term) : false;
      return matchTitle || matchLoc || matchCat;
    }
    return true;
  });

  const getStatusBadge = (status: EmployerJob['status']) => {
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
            <Archive size={12} /> Closed / Archived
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

  const isModalOpen = isCreateModalOpen || editingJob !== null;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#17211B]">Job Postings Management</h2>
          <p className="text-xs text-[#526057]">
            Create, edit, and monitor your career opportunities and track applicant volumes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#526057]" />
            <input
              type="text"
              placeholder="Search your jobs..."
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
            <Plus size={14} /> Post Job
          </button>
        </div>
      </div>

      {/* Jobs Table / Cards */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-[#526057]">Loading your job postings...</div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white border border-[#DCE5DA] rounded-2xl p-10 text-center shadow-sm">
          <Briefcase size={32} className="mx-auto text-[#526057]/40 mb-3" />
          <h3 className="text-sm font-bold text-[#17211B] mb-1">No job postings found</h3>
          <p className="text-xs text-[#526057] max-w-md mx-auto mb-4">
            {searchTerm || statusFilter !== 'all'
              ? 'No jobs match your selected search or filter. Try clearing filters.'
              : 'You have not created any job listings yet. Click "Post Job" to create your first vacancy.'}
          </p>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
          >
            <Plus size={14} /> Create First Job Posting
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white border border-[#DCE5DA] rounded-2xl p-5 hover:border-[#108A00] transition-all shadow-sm"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#17211B]">{job.title}</h3>
                    {getStatusBadge(job.status)}
                    {job.vacancies > 1 && (
                      <span className="text-[11px] font-semibold text-[#526057] bg-gray-100 px-2 py-0.5 rounded-full">
                        {job.vacancies} vacancies
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526057]">
                    <div className="flex items-center gap-1">
                      <MapPin size={13} className="text-[#108A00]" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign size={13} />
                      <span className="font-semibold text-[#17211B]">{job.salary || job.compensation}</span>
                    </div>
                    <div>
                      Type: <strong>{job.employment_type || job.work_type}</strong>
                    </div>
                  </div>

                  {job.moderation_note && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-1.5">
                      <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-600" />
                      <span>
                        <strong>Moderation Note:</strong> {job.moderation_note}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Action Box */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onViewJobApplicants(job.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFF8EC] hover:bg-[#DCE5DA] text-[#108A00] text-xs font-bold transition-colors"
                  >
                    <Users size={14} /> Applicants ({job.applicants_count})
                  </button>

                  <button
                    type="button"
                    onClick={() => startEditJob(job)}
                    className="p-2 rounded-xl border border-[#DCE5DA] hover:bg-[#F8FAF7] text-[#526057] transition-colors"
                    title="Edit Job"
                    aria-label="Edit Job"
                  >
                    <Edit3 size={15} />
                  </button>

                  {job.status !== 'closed' && (
                    <button
                      type="button"
                      onClick={() => handleCloseJob(job.id)}
                      className="p-2 rounded-xl border border-[#DCE5DA] hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-[#526057] transition-colors"
                      title="Close Job"
                      aria-label="Close Job"
                    >
                      <Archive size={15} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT JOB MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#DCE5DA] flex items-center justify-between bg-[#F8FAF7]">
              <div>
                <h3 className="text-base font-bold text-[#17211B]">
                  {editingJob ? `Edit Job Posting: ${editingJob.title}` : 'Post a New Career Opportunity'}
                </h3>
                <p className="text-xs text-[#526057]">
                  {editingJob
                    ? 'Update job specification, requirements, or compensation.'
                    : 'Submit vacancy details for Admin moderation and marketplace publication.'}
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

              {editingJob?.status === 'published' && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    <strong>Moderation Safeguard:</strong> Submitting significant changes (title, salary, location,
                    terms) to a live job moves it to <strong>Pending Moderation</strong> so administrators can verify
                    updates before they appear on the marketplace.
                  </span>
                </div>
              )}

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={titleId} className="block text-xs font-bold mb-1">
                    Job Title <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    id={titleId}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Certified Commercial Welder"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={categoryId} className="block text-xs font-bold mb-1">Category / Sector:</label>
                  <input
                    id={categoryId}
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Mechanical / Engineering"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Industry & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={industryId} className="block text-xs font-bold mb-1">Industry:</label>
                  <input
                    id={industryId}
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. Oil & Gas / Energy"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={locationId} className="block text-xs font-bold mb-1">
                    Location <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    id={locationId}
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Dammam, KSA"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Employment Type & Schedule */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor={employmentTypeId} className="block text-xs font-bold mb-1">Employment Type:</label>
                  <select
                    id={employmentTypeId}
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  >
                    <option value="Full-Time • Onsite">Full-Time • Onsite</option>
                    <option value="Contract • Visa Sponsored">Contract • Visa Sponsored</option>
                    <option value="Full-Time • Remote">Full-Time • Remote</option>
                    <option value="Part-Time">Part-Time</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={scheduleId} className="block text-xs font-bold mb-1">Working Schedule:</label>
                  <input
                    id={scheduleId}
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="e.g. Rotational 8h shift"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={vacanciesId} className="block text-xs font-bold mb-1">Vacancies:</label>
                  <input
                    id={vacanciesId}
                    type="number"
                    min="1"
                    value={vacancies}
                    onChange={(e) => setVacancies(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Salary / Compensation */}
              <div>
                <label htmlFor={salaryId} className="block text-xs font-bold mb-1">
                  Salary / Compensation <span className="text-rose-500">*</span>:
                </label>
                <input
                  id={salaryId}
                  type="text"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="e.g. SAR 5,200 / month or AED 6,500 – 8,000"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                />
              </div>

              {/* Requirements & Skills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={requirementsId} className="block text-xs font-bold mb-1">Experience / Candidate Requirements:</label>
                  <input
                    id={requirementsId}
                    type="text"
                    value={candidateRequirements}
                    onChange={(e) => setCandidateRequirements(e.target.value)}
                    placeholder="e.g. 3+ Years in heavy fabrication"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
                <div>
                  <label htmlFor={skillsId} className="block text-xs font-bold mb-1">Required Skills (comma separated):</label>
                  <input
                    id={skillsId}
                    type="text"
                    value={skillsStr}
                    onChange={(e) => setSkillsStr(e.target.value)}
                    placeholder="e.g. TIG Welding, Blueprint Reading, Safety"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                  />
                </div>
              </div>

              {/* Benefits */}
              <div>
                <label htmlFor={benefitsId} className="block text-xs font-bold mb-1">Benefits Provided (comma separated):</label>
                <input
                  id={benefitsId}
                  type="text"
                  value={benefitsStr}
                  onChange={(e) => setBenefitsStr(e.target.value)}
                  placeholder="e.g. Visa Sponsored, Accommodation, Health Cover, Annual Ticket"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor={descriptionId} className="block text-xs font-bold mb-1">
                  Full Job Description <span className="text-rose-500">*</span>:
                </label>
                <textarea
                  id={descriptionId}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the duties, role expectations, working environment, and qualification criteria..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00] resize-none"
                />
              </div>

              {/* Screening Question */}
              <div>
                <label htmlFor={screeningQId} className="block text-xs font-bold mb-1">Screening Question (Optional):</label>
                <input
                  id={screeningQId}
                  type="text"
                  value={screeningQuestion}
                  onChange={(e) => setScreeningQuestion(e.target.value)}
                  placeholder="e.g. Do you hold a valid commercial welding certificate?"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DA] bg-white focus:outline-none focus:border-[#108A00]"
                />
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
                  onClick={() => handleSaveJob('draft')}
                  className="px-4 py-2 rounded-xl border border-[#DCE5DA] bg-white hover:bg-gray-100 text-[#17211B] text-xs font-bold transition-all shadow-xs"
                >
                  Save as Draft
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSaveJob('pending_approval')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-bold transition-all shadow-xs"
                >
                  <Send size={13} /> {isSubmitting ? 'Submitting...' : 'Submit for Moderation'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
