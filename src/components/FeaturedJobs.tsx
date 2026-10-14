import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, Bookmark, ArrowRight, ShieldCheck, X } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  workType: string;
  compensation: string;
  experience: string;
  skills: string[];
  postedTime: string;
  verifiedEmployer: boolean;
  description: string;
}

const sampleJobs: Job[] = [
  {
    id: 'job-1',
    title: "Senior Industrial Electrician",
    company: "PowerGrid Middle East",
    location: "Dubai, UAE",
    workType: "Full-Time • Onsite",
    compensation: "AED 6,500 – 8,000 / month",
    experience: "5+ Years",
    skills: ["Industrial Wiring", "HVAC Panels", "PLC Diagnostics"],
    postedTime: "2 hours ago",
    verifiedEmployer: true,
    description: "Seeking a licensed senior industrial electrician for commercial substation maintenance and heavy distribution panel assembly in Dubai."
  },
  {
    id: 'job-2',
    title: "Certified Commercial Welder (6G / TIG)",
    company: "Gulf Energy Contractors",
    location: "Dammam, KSA",
    workType: "Contract • Visa Sponsored",
    compensation: "SAR 5,200 / month",
    experience: "3+ Years",
    skills: ["TIG Welding", "Pipe Fitting", "Blueprint Reading"],
    postedTime: "5 hours ago",
    verifiedEmployer: true,
    description: "Certified welders required for pipeline maintenance project. Includes furnished accommodation, insurance, and round-trip flight allowances."
  },
  {
    id: 'job-3',
    title: "Civil Construction Site Supervisor",
    company: "Al-Hussain Engineering & Infra",
    location: "Lahore, Pakistan",
    workType: "Full-Time",
    compensation: "PKR 140,000 / month",
    experience: "4+ Years",
    skills: ["Site Safety", "Vendor Coordination", "AutoCAD"],
    postedTime: "1 day ago",
    verifiedEmployer: true,
    description: "Supervise civil construction milestones for multi-story residential towers, enforce site safety regulations, and track labor productivity."
  },
  {
    id: 'job-4',
    title: "Full-Stack Web Developer",
    company: "TechNexus Global",
    location: "Karachi / Remote",
    workType: "Remote • Full-Time",
    compensation: "PKR 220,000 – 280,000 / month",
    experience: "3+ Years",
    skills: ["React", "TypeScript", "Node.js", "TailwindCSS"],
    postedTime: "2 days ago",
    verifiedEmployer: true,
    description: "Build marketplace features and client portals with modern React and TypeScript architecture. Flexible working hours and remote allowance."
  }
];

export default function FeaturedJobs() {
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [activeJobModal, setActiveJobModal] = useState<Job | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const toggleSave = (jobId: string, jobTitle: string) => {
    if (savedJobs.includes(jobId)) {
      setSavedJobs(savedJobs.filter(id => id !== jobId));
      setSaveNotice(`Removed "${jobTitle}" from saved jobs`);
    } else {
      setSavedJobs([...savedJobs, jobId]);
      setSaveNotice(`Saved "${jobTitle}" to your list (Demo)`);
    }
    setTimeout(() => setSaveNotice(null), 2500);
  };

  return (
    <section id="jobs" className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-2">
              Marketplace Opportunities
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight">
              Featured Opportunities
            </h2>
            <p className="text-sm sm:text-base text-[#526057] mt-1.5">
              Verified job openings across skilled trades, engineering, and digital roles. <span className="text-xs bg-[#F7F9F7] border border-[#DCE5DA] px-2 py-0.5 rounded text-[#526057] font-medium">Sample verified records</span>
            </p>
          </div>
          
          <a
            href="#talent"
            className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-[#108A00] hover:text-[#0B6B00] transition-colors group"
          >
            <span>Explore Employer Directory</span>
            <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Floating Notice */}
        <AnimatePresence>
          {saveNotice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-4 p-3 bg-[#EFF8EC] border border-[#108A00]/30 text-[#108A00] text-xs font-medium rounded-xl text-center"
            >
              {saveNotice}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sampleJobs.map((job) => {
            const isSaved = savedJobs.includes(job.id);
            return (
              <motion.article
                key={job.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35 }}
                className="bg-white rounded-2xl p-6 border border-[#DCE5DA] hover:border-[#108A00]/40 hover:shadow-[0_8px_24px_rgba(23,33,27,0.06)] transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Title, Employer, Bookmark */}
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs font-medium text-[#526057] bg-[#F7F9F7] px-2.5 py-0.5 rounded-md border border-[#DCE5DA]">
                          {job.workType}
                        </span>
                        {job.verifiedEmployer && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded-md">
                            <ShieldCheck size={12} /> Employer Verified
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-[#17211B] hover:text-[#108A00] transition-colors leading-snug">
                        {job.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[#526057] mt-0.5">
                        {job.company}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSave(job.id, job.title)}
                      aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title} to saved jobs`}
                      className={`p-2.5 rounded-full border transition-all focus:outline-none ${
                        isSaved
                          ? 'bg-[#EFF8EC] border-[#108A00] text-[#108A00]'
                          : 'border-[#DCE5DA] text-[#526057] hover:text-[#108A00] hover:bg-[#F7F9F7]'
                      }`}
                    >
                      <Bookmark size={18} className={isSaved ? 'fill-current' : ''} />
                    </button>
                  </div>

                  {/* Metadata Chips: Location, Pay, Exp */}
                  <div className="flex flex-wrap gap-y-2 gap-x-4 text-xs sm:text-sm text-[#526057] my-3.5">
                    <div className="flex items-center gap-1">
                      <MapPin size={15} className="text-[#108A00]" />
                      <span>{job.location}</span>
                    </div>
                    <div className="font-semibold text-[#17211B]">
                      {job.compensation}
                    </div>
                    <div className="text-[#526057]">
                      Exp: {job.experience}
                    </div>
                  </div>

                  {/* Skill Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="bg-[#F7F9F7] text-[#17211B] text-xs px-2.5 py-1 rounded-md border border-[#DCE5DA]/60 font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Bar: Posted Time & Action */}
                <div className="flex justify-between items-center border-t border-[#DCE5DA]/60 pt-4 mt-auto">
                  <span className="text-xs text-[#526057] flex items-center gap-1">
                    <Clock size={14} /> Posted {job.postedTime}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveJobModal(job)}
                      className="text-xs font-semibold text-[#526057] hover:text-[#17211B] px-3 py-2 rounded-lg hover:bg-[#F7F9F7] transition-colors"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveJobModal(job)}
                      className="bg-[#108A00] hover:bg-[#0B6B00] text-white px-4 py-2 rounded-full text-xs font-semibold transition-all transform hover:scale-[1.02] shadow-xs"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Mobile View All */}
        <div className="md:hidden mt-8 text-center">
          <a
            href="#talent"
            className="inline-block w-full border border-[#DCE5DA] text-[#17211B] py-3 rounded-full font-semibold text-sm hover:bg-[#F7F9F7] transition-colors"
          >
            Explore All Opportunities
          </a>
        </div>

      </div>

      {/* Modal for Sample Job Details */}
      <AnimatePresence>
        {activeJobModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#DCE5DA] relative"
            >
              <button
                type="button"
                onClick={() => setActiveJobModal(null)}
                aria-label="Close modal"
                className="absolute top-5 right-5 p-1.5 text-[#526057] hover:text-[#17211B] rounded-lg hover:bg-[#F7F9F7]"
              >
                <X size={20} />
              </button>

              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#EFF8EC] text-[#108A00] text-xs font-semibold mb-2">
                Sample Opportunity Preview
              </div>
              <h3 className="text-xl font-bold text-[#17211B]">{activeJobModal.title}</h3>
              <p className="text-sm font-medium text-[#526057] mt-0.5">{activeJobModal.company} • {activeJobModal.location}</p>

              <div className="bg-[#F7F9F7] rounded-xl p-3.5 my-4 border border-[#DCE5DA] space-y-1.5 text-xs text-[#17211B]">
                <p><strong>Compensation:</strong> {activeJobModal.compensation}</p>
                <p><strong>Work Type:</strong> {activeJobModal.workType}</p>
                <p><strong>Experience:</strong> {activeJobModal.experience}</p>
              </div>

              <p className="text-sm text-[#526057] leading-relaxed mb-4">
                {activeJobModal.description}
              </p>

              <div className="text-xs text-[#526057] bg-[#EFF8EC]/60 p-3 rounded-xl border border-[#DCE5DA] mb-6">
                <strong>Platform Notice:</strong> Full candidate applications, document vetting, and direct employer messaging will be active when the job application portal opens.
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveJobModal(null)}
                  className="flex-1 bg-[#108A00] text-white py-2.5 rounded-full text-sm font-semibold hover:bg-[#0B6B00] transition-colors"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

