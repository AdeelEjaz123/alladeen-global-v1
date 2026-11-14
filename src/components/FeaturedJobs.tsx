import { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, Bookmark, ShieldCheck, X, Sparkles, SlidersHorizontal } from 'lucide-react';
import SpatialCard3D from './SpatialCard3D';
import KineticText from './KineticText';

interface Job {
  id: string;
  num: string;
  title: string;
  company: string;
  location: string;
  workType: string;
  compensation: string;
  experience: string;
  skills: string[];
  postedTime: string;
  verifiedEmployer: boolean;
  benefits: string[];
  description: string;
}

const sampleJobs: Job[] = [
  {
    id: 'job-1',
    num: '01',
    title: "Senior Industrial Electrician",
    company: "PowerGrid Middle East",
    location: "Dubai, UAE",
    workType: "Full-Time • Onsite",
    compensation: "AED 6,500 – 8,000 / month",
    experience: "5+ Years",
    skills: ["Industrial Wiring", "HVAC Panels", "PLC Diagnostics"],
    benefits: ["Visa Sponsored", "Accommodation Provided", "Direct Contract"],
    postedTime: "2 hours ago",
    verifiedEmployer: true,
    description: "Seeking a licensed senior industrial electrician for commercial substation maintenance and heavy distribution panel assembly in Dubai."
  },
  {
    id: 'job-2',
    num: '02',
    title: "Certified Commercial Welder (6G / TIG)",
    company: "Gulf Energy Contractors",
    location: "Dammam, KSA",
    workType: "Contract • Visa Sponsored",
    compensation: "SAR 5,200 / month",
    experience: "3+ Years",
    skills: ["TIG Welding", "Pipe Fitting", "Blueprint Reading"],
    benefits: ["Visa Sponsored", "Flight Ticket Included", "Health Cover"],
    postedTime: "5 hours ago",
    verifiedEmployer: true,
    description: "Certified welders required for pipeline maintenance project. Includes furnished accommodation, insurance, and round-trip flight allowances."
  },
  {
    id: 'job-3',
    num: '03',
    title: "Civil Construction Site Supervisor",
    company: "Al-Hussain Engineering & Infra",
    location: "Lahore, Pakistan",
    workType: "Full-Time",
    compensation: "PKR 140,000 / month",
    experience: "4+ Years",
    skills: ["Site Safety", "Vendor Coordination", "AutoCAD"],
    benefits: ["Provident Fund", "EOBI Registered", "Medical Allowance"],
    postedTime: "1 day ago",
    verifiedEmployer: true,
    description: "Supervise civil construction milestones for multi-story residential towers, enforce site safety regulations, and track labor productivity."
  },
  {
    id: 'job-4',
    num: '04',
    title: "Full-Stack Web Developer",
    company: "TechNexus Global",
    location: "Karachi / Remote",
    workType: "Remote • Full-Time",
    compensation: "PKR 220,000 – 280,000 / month",
    experience: "3+ Years",
    skills: ["React", "TypeScript", "Node.js", "TailwindCSS"],
    benefits: ["Annual Bonus", "Health Insurance", "Remote Flexibility"],
    postedTime: "2 days ago",
    verifiedEmployer: true,
    description: "Build marketplace features and client portals with modern React and TypeScript architecture. Flexible working hours and remote allowance."
  }
];

export default function FeaturedJobs() {
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [activeJobModal, setActiveJobModal] = useState<Job | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState(1);
  const [maxScrollX, setMaxScrollX] = useState(650);

  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateScroll = () => {
      if (trackRef.current) {
        const trackWidth = trackRef.current.scrollWidth;
        const container = trackRef.current.parentElement;
        const containerWidth = container ? container.clientWidth : window.innerWidth;
        // Exactly scroll until the last card aligns with the right side of the container
        const distance = trackWidth - containerWidth;
        setMaxScrollX(Math.max(0, distance));
      }
    };

    updateScroll();
    window.addEventListener('resize', updateScroll);
    return () => window.removeEventListener('resize', updateScroll);
  }, []);

  // MKVision-style scroll-to-horizontal translation
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Desktop horizontal translate - stops exactly when last card docks at the right edge
  const horizontalX = useTransform(scrollYProgress, (progress) => {
    const clamped = Math.min(1, Math.max(0, (progress - 0.05) / 0.85));
    return -clamped * maxScrollX;
  });

  const progressBarWidth = useTransform(scrollYProgress, (progress) => {
    const clamped = Math.min(1, Math.max(0, (progress - 0.05) / 0.85));
    return `${25 + clamped * 75}%`;
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const clamped = Math.min(1, Math.max(0, (latest - 0.05) / 0.85));
    const cardNum = Math.min(4, Math.max(1, Math.floor(clamped * 3.99) + 1));
    setActiveCard(cardNum);
  });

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
    <section id="jobs" ref={containerRef} className="relative bg-white lg:h-[175vh]">
      
      {/* Pinned Desktop Viewport (Sticky on scroll) */}
      <div className="lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden flex flex-col justify-center py-16 lg:py-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mb-6 lg:mb-8">
          
          {/* Section Header with Kinetic Typography */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-2">
                <Sparkles size={13} />
                <span>Featured Project & Job Showcase</span>
              </div>
              <div>
                <KineticText
                  tag="h2"
                  text="Explore Verified Opportunities"
                  highlightWord="Opportunities"
                  highlightClass="text-[#108A00]"
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight"
                />
              </div>
              <p className="text-sm sm:text-base text-[#526057] mt-1.5">
                Horizontal showcase of pre-vetted positions. <span className="hidden lg:inline text-xs bg-[#EFF8EC] text-[#108A00] font-semibold px-2 py-0.5 rounded ml-1">Scroll down to scrub carousel</span>
              </p>
            </div>

            {/* Scrubber Progress indicator (MKVision style) */}
            <div className="hidden lg:flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#526057]">
                <SlidersHorizontal size={14} className="text-[#108A00]" />
                <span>Scroll to scrub</span>
                <span className="text-[#108A00] font-bold">0{activeCard} / 04</span>
              </div>
              <div className="w-36 h-1.5 bg-[#F7F9F7] rounded-full overflow-hidden border border-[#DCE5DA]">
                <motion.div
                  style={{ width: progressBarWidth }}
                  className="h-full bg-[#108A00] rounded-full"
                />
              </div>
            </div>
          </div>

          {/* Floating Save Notice */}
          <AnimatePresence>
            {saveNotice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-3 p-2.5 bg-[#EFF8EC] border border-[#108A00]/30 text-[#108A00] text-xs font-medium rounded-xl text-center"
              >
                {saveNotice}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Horizontal Scrubbing Track */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full overflow-x-auto lg:overflow-visible scrollbar-none">
          <motion.div
            ref={trackRef}
            style={{ x: horizontalX }}
            className="flex flex-col lg:flex-row gap-6 w-full lg:w-max pb-4"
          >
            {sampleJobs.map((job) => {
              const isSaved = savedJobs.includes(job.id);
              return (
                <div key={job.id} className="w-full lg:w-[460px] shrink-0">
                  <SpatialCard3D maxTilt={7} depth={15}>
                    <article className="bg-white rounded-2xl p-6 sm:p-7 border border-[#DCE5DA] hover:border-[#108A00]/50 shadow-[0_8px_24px_rgba(23,33,27,0.06)] hover:shadow-[0_20px_40px_rgba(23,33,27,0.12)] transition-all flex flex-col justify-between h-full group relative overflow-hidden">
                      
                      {/* Big watermark number (MKVision style) */}
                      <span className="absolute -bottom-4 right-4 text-7xl font-black text-gray-100/70 select-none pointer-events-none group-hover:text-[#EFF8EC] transition-colors">
                        {job.num}
                      </span>

                      <div className="relative z-10">
                        {/* Top Bar: Title, Employer, Bookmark */}
                        <div className="flex justify-between items-start gap-4 mb-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap mb-1.5">
                              <span className="text-xs font-semibold text-[#526057] bg-[#F7F9F7] px-2.5 py-0.5 rounded-md border border-[#DCE5DA]">
                                {job.workType}
                              </span>
                              {job.verifiedEmployer && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded-md">
                                  <ShieldCheck size={12} /> Employer Verified
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold text-[#17211B] group-hover:text-[#108A00] transition-colors leading-snug">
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
                        <div className="flex flex-wrap gap-y-2 gap-x-4 text-xs sm:text-sm text-[#526057] my-3.5 bg-[#F7F9F7] p-3 rounded-xl border border-[#DCE5DA]">
                          <div className="flex items-center gap-1">
                            <MapPin size={15} className="text-[#108A00]" />
                            <span>{job.location}</span>
                          </div>
                          <div className="font-bold text-[#17211B]">
                            {job.compensation}
                          </div>
                          <div className="text-[#526057]">
                            Exp: {job.experience}
                          </div>
                        </div>

                        {/* Key Benefits Badges */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {job.benefits.map((b) => (
                            <span
                              key={b}
                              className="inline-flex items-center text-[11px] font-semibold text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded-md"
                            >
                              ✓ {b}
                            </span>
                          ))}
                        </div>

                        {/* Skill Badges */}
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {job.skills.map((skill) => (
                            <span
                              key={skill}
                              className="bg-white text-[#17211B] text-xs px-2.5 py-1 rounded-md border border-[#DCE5DA] font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Footer Bar: Posted Time & Action */}
                      <div className="flex justify-between items-center border-t border-[#DCE5DA]/60 pt-4 mt-auto relative z-10">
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

                    </article>
                  </SpatialCard3D>
                </div>
              );
            })}
          </motion.div>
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
                <p><strong>Included Benefits:</strong> {activeJobModal.benefits.join(" • ")}</p>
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
