import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Briefcase, Clock3, DollarSign, LoaderCircle, MapPin, Search } from 'lucide-react';
import { apiGet, apiSend } from '../lib/api';

type CandidateJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  work_type: string;
  compensation: string;
  experience_required: string;
  skills: string[];
  benefits: string[];
  description: string;
  created_at: string;
  application_status: string | null;
};

export default function JobSeekerJobs() {
  const [jobs, setJobs] = useState<CandidateJob[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [applicationError, setApplicationError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setLoadingError(null);
    try {
      setJobs(await apiGet<CandidateJob[]>('/profile/jobs'));
    } catch (error) {
      setLoadingError(error instanceof Error ? error.message : 'Could not load available jobs.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadJobs);
  }, [loadJobs]);

  const applyForJob = async (job: CandidateJob) => {
    setApplyingJobId(job.id);
    setApplicationError(null);
    try {
      await apiSend(`/profile/jobs/${job.id}/applications`, 'POST');
      setJobs((current) => current.map((item) =>
        item.id === job.id ? { ...item, application_status: 'submitted' } : item,
      ));
    } catch (error) {
      setApplicationError(error instanceof Error ? error.message : 'Could not submit your application.');
    } finally {
      setApplyingJobId(null);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const term = searchTerm.trim().toLowerCase();
    return !term || [
      job.title,
      job.company,
      job.location,
      ...job.skills,
    ].some((value) => value.toLowerCase().includes(term));
  });

  return (
    <section id="available-jobs" aria-labelledby="available-jobs-title" className="mb-8 scroll-mt-24 rounded-2xl border border-[#DCE5DA] bg-white p-5 shadow-[0_1px_3px_rgba(23,33,27,0.04)] sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">Career opportunities</p>
          <h2 id="available-jobs-title" className="mt-1 text-xl font-semibold text-[#17211B]">Browse published jobs</h2>
          <p className="mt-1 text-sm leading-6 text-[#526057]">Explore active roles from approved Job Givers and apply directly.</p>
        </div>
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search jobs</span>
          <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#718074]" />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search title, company, skill..."
            className="w-full rounded-xl border border-[#DCE5DA] py-2.5 pl-9 pr-3 text-sm text-[#17211B] placeholder:text-[#89948C] focus:border-[#108A00] focus:outline-none focus:ring-2 focus:ring-[#108A00]/20"
          />
        </label>
      </div>

      {applicationError && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {applicationError}
        </p>
      )}

      {loadingError ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          <span className="flex items-start gap-2"><AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />{loadingError}</span>
          <button type="button" onClick={() => void loadJobs()} className="font-semibold underline underline-offset-2">Try again</button>
        </div>
      ) : isLoading ? (
        <div role="status" className="flex min-h-32 items-center justify-center gap-2 text-sm text-[#526057]">
          <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-[#108A00]" />
          Loading published jobs…
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-[#F7F9F7] px-4 py-8 text-center">
          <Briefcase size={26} aria-hidden="true" className="mx-auto text-[#718074]" />
          <p className="mt-2 text-sm font-semibold text-[#17211B]">
            {jobs.length === 0 ? 'No published jobs are available right now.' : 'No jobs match your search.'}
          </p>
          <p className="mt-1 text-xs text-[#526057]">
            {jobs.length === 0 ? 'Check back soon for new opportunities.' : 'Try a different title, company, location, or skill.'}
          </p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-[#E8EEE6] border-y border-[#E8EEE6]">
          {filteredJobs.map((job) => (
            <li key={job.id} className="py-5 first:pt-4 last:pb-4">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#17211B]">{job.title}</h3>
                    <p className="mt-1 text-sm font-medium text-[#108A00]">{job.company}</p>
                  </div>
                  <span className="rounded-full bg-[#F3F6F2] px-2.5 py-1 text-xs font-medium text-[#526057]">{job.work_type}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#526057]">
                  <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{job.location}</span>
                  <span className="inline-flex items-center gap-1"><DollarSign size={14} aria-hidden="true" />{job.compensation}</span>
                  <span className="inline-flex items-center gap-1"><Clock3 size={14} aria-hidden="true" />{job.experience_required}</span>
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#526057]">{job.description}</p>
                {job.skills.length > 0 && (
                  <ul aria-label="Required skills" className="mt-3 flex flex-wrap gap-1.5">
                    {job.skills.map((skill) => (
                      <li key={skill} className="rounded-md border border-[#DCE5DA] bg-[#F8FAF7] px-2 py-1 text-xs text-[#526057]">{skill}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#718074]">Posted {new Date(job.created_at).toLocaleDateString()}</span>
                <button
                  type="button"
                  disabled={Boolean(job.application_status) || applyingJobId === job.id}
                  onClick={() => void applyForJob(job)}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#108A00] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B6B00] disabled:cursor-not-allowed disabled:bg-[#EFF8EC] disabled:text-[#24551C]"
                >
                  {applyingJobId === job.id
                    ? <><LoaderCircle size={15} aria-hidden="true" className="animate-spin" /> Applying…</>
                    : job.application_status
                      ? 'Application submitted'
                      : 'Apply now'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
