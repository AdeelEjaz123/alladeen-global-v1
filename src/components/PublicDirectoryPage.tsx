import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Clock3,
  DollarSign,
  GraduationCap,
  LoaderCircle,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { apiSend } from '../lib/api';

export type DirectoryMode = 'jobs' | 'talent' | 'training';

type PublicJob = {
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
};

type PublicTalent = {
  id: string;
  full_name: string;
  title: string;
  city: string;
  country: string;
  industry: string;
  experience_years: string;
  summary: string;
  verified_at: string | null;
};

type PublicCourse = {
  id: string;
  title: string;
  category: string;
  description: string;
  skill_outcomes: string[];
  duration: string;
  instructor_name: string;
  delivery_mode: string;
  location: string | null;
  fee_information: string;
  institution_name: string;
  created_at: string;
};

type PublicDirectoryPageProps = {
  mode: DirectoryMode;
  user: User | null;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenLms: () => void;
};

export default function PublicDirectoryPage({
  mode,
  user,
  onOpenAuth,
  onOpenLms,
}: PublicDirectoryPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [talent, setTalent] = useState<PublicTalent[]>([]);
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [appliedJobIds, setAppliedJobIds] = useState<Record<string, boolean>>({});
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setActionMessage(null);
    try {
      const endpoint =
        mode === 'jobs'
          ? '/api/public/jobs'
          : mode === 'talent'
            ? '/api/public/talent'
            : '/api/public/courses';
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error('Could not load directory data.');
      const data = await response.json();
      if (mode === 'jobs') setJobs(data);
      else if (mode === 'talent') setTalent(data);
      else setCourses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load records.');
    } finally {
      setIsLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    setSearchTerm('');
    void loadData();
  }, [loadData]);

  const handleApplyJob = async (jobId: string) => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    setApplyingJobId(jobId);
    setActionMessage(null);
    try {
      await apiSend(`/profile/jobs/${jobId}/applications`, 'POST');
      setAppliedJobIds((prev) => ({ ...prev, [jobId]: true }));
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Could not submit application.');
    } finally {
      setApplyingJobId(null);
    }
  };

  const term = searchTerm.trim().toLowerCase();

  const filteredJobs = jobs.filter((job) =>
    !term || [job.title, job.company, job.location, ...job.skills].some((v) => v.toLowerCase().includes(term)),
  );
  const filteredTalent = talent.filter((person) =>
    !term || [person.full_name, person.title, person.city, person.country, person.industry].some((v) => v.toLowerCase().includes(term)),
  );
  const filteredCourses = courses.filter((course) =>
    !term || [course.title, course.category, course.institution_name, ...(course.skill_outcomes || [])].some((v) => v.toLowerCase().includes(term)),
  );

  const headerMeta = {
    jobs: {
      eyebrow: 'Career opportunities',
      title: 'Browse published jobs',
      subtitle: 'Explore active roles from approved Job Givers and apply directly.',
      placeholder: 'Search title, company, skill...',
    },
    talent: {
      eyebrow: 'Verified global talent',
      title: 'Browse verified candidates',
      subtitle: 'Discover pre-vetted, admin-verified professionals ready for global deployment.',
      placeholder: 'Search name, title, city, industry...',
    },
    training: {
      eyebrow: 'Accredited programs',
      title: 'Browse training courses',
      subtitle: 'Explore skill-building programs and certifications from approved institutions.',
      placeholder: 'Search course, category, institution...',
    },
  }[mode];

  return (
    <div className="min-h-screen bg-[#F8FAF7] pt-24 pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-[#DCE5DA] bg-white p-5 shadow-[0_1px_3px_rgba(23,33,27,0.04)] sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">
                {headerMeta.eyebrow}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-[#17211B]">{headerMeta.title}</h1>
              <p className="mt-1 text-sm leading-6 text-[#526057]">{headerMeta.subtitle}</p>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Search</span>
              <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#718074]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={headerMeta.placeholder}
                className="w-full rounded-xl border border-[#DCE5DA] py-2.5 pl-9 pr-3 text-sm text-[#17211B] placeholder:text-[#89948C] focus:border-[#108A00] focus:outline-none focus:ring-2 focus:ring-[#108A00]/20"
              />
            </label>
          </div>

          {actionMessage && (
            <div role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {actionMessage}
            </div>
          )}

          {error ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
              <span className="flex items-start gap-2">
                <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                {error}
              </span>
              <button type="button" onClick={() => void loadData()} className="font-semibold underline underline-offset-2">
                Try again
              </button>
            </div>
          ) : isLoading ? (
            <div role="status" className="flex min-h-40 items-center justify-center gap-2 text-sm text-[#526057]">
              <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-[#108A00]" />
              Loading…
            </div>
          ) : mode === 'jobs' ? (
            filteredJobs.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-[#F7F9F7] px-4 py-10 text-center">
                <Briefcase size={28} className="mx-auto text-[#718074]" />
                <p className="mt-2 text-sm font-semibold text-[#17211B]">No published jobs match your search.</p>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-[#E8EEE6] border-y border-[#E8EEE6]">
                {filteredJobs.map((job) => (
                  <li key={job.id} className="py-5 first:pt-4 last:pb-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold text-[#17211B]">{job.title}</h2>
                        <p className="mt-1 text-sm font-medium text-[#108A00]">{job.company}</p>
                      </div>
                      <span className="rounded-full bg-[#F3F6F2] px-2.5 py-1 text-xs font-medium text-[#526057]">
                        {job.work_type}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#526057]">
                      <span className="inline-flex items-center gap-1"><MapPin size={14} />{job.location}</span>
                      <span className="inline-flex items-center gap-1"><DollarSign size={14} />{job.compensation}</span>
                      <span className="inline-flex items-center gap-1"><Clock3 size={14} />{job.experience_required}</span>
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#526057]">{job.description}</p>
                    {job.skills.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {job.skills.map((skill) => (
                          <li key={skill} className="rounded-md border border-[#DCE5DA] bg-[#F8FAF7] px-2 py-1 text-xs text-[#526057]">
                            {skill}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#718074]">Posted {new Date(job.created_at).toLocaleDateString()}</span>
                      <button
                        type="button"
                        disabled={Boolean(appliedJobIds[job.id]) || applyingJobId === job.id}
                        onClick={() => void handleApplyJob(job.id)}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#108A00] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B6B00] disabled:bg-[#EFF8EC] disabled:text-[#24551C]"
                      >
                        {applyingJobId === job.id
                          ? <><LoaderCircle size={15} className="animate-spin" /> Applying…</>
                          : appliedJobIds[job.id]
                            ? 'Application submitted'
                            : 'Apply now'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : mode === 'talent' ? (
            filteredTalent.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-[#F7F9F7] px-4 py-10 text-center">
                <Users size={28} className="mx-auto text-[#718074]" />
                <p className="mt-2 text-sm font-semibold text-[#17211B]">No verified talent matches your search.</p>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-[#E8EEE6] border-y border-[#E8EEE6]">
                {filteredTalent.map((person) => (
                  <li key={person.id} className="py-5 first:pt-4 last:pb-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-semibold text-[#17211B]">{person.full_name}</h2>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF8EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#108A00]">
                            <CheckCircle2 size={12} /> Verified Talent
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-[#108A00]">{person.title}</p>
                      </div>
                      {person.industry && (
                        <span className="rounded-full bg-[#F3F6F2] px-2.5 py-1 text-xs font-medium text-[#526057]">
                          {person.industry}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#526057]">
                      {(person.city || person.country) && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={14} />{[person.city, person.country].filter(Boolean).join(', ')}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock3 size={14} />{person.experience_years || '0'} Years Experience
                      </span>
                    </div>
                    {person.summary && (
                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#526057]">{person.summary}</p>
                    )}
                  </li>
                ))}
              </ul>
            )
          ) : filteredCourses.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-[#F7F9F7] px-4 py-10 text-center">
              <GraduationCap size={28} className="mx-auto text-[#718074]" />
              <p className="mt-2 text-sm font-semibold text-[#17211B]">No published training courses match your search.</p>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-[#E8EEE6] border-y border-[#E8EEE6]">
              {filteredCourses.map((course) => (
                <li key={course.id} className="py-5 first:pt-4 last:pb-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-[#17211B]">{course.title}</h2>
                      <p className="mt-1 text-sm font-medium text-[#108A00]">{course.institution_name}</p>
                    </div>
                    <span className="rounded-full bg-[#F3F6F2] px-2.5 py-1 text-xs font-medium text-[#526057]">
                      {course.delivery_mode}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#526057]">
                    <span className="inline-flex items-center gap-1"><Clock3 size={14} />{course.duration}</span>
                    {course.location && <span className="inline-flex items-center gap-1"><MapPin size={14} />{course.location}</span>}
                    <span className="inline-flex items-center gap-1"><DollarSign size={14} />{course.fee_information}</span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#526057]">{course.description}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#718074]">Category: {course.category}</span>
                    <button
                      type="button"
                      onClick={onOpenLms}
                      className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#108A00] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B6B00]"
                    >
                      Enroll in LMS
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
