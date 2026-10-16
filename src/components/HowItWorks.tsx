import { useState, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { UserCheck, FileBadge, Search, CheckCircle, Building2, FilePlus, Users, Briefcase } from 'lucide-react';
import KineticText from './KineticText';

interface Step {
  num: string;
  title: string;
  desc: string;
  detail: string;
  icon: React.ReactNode;
}

const talentSteps: Step[] = [
  {
    num: "01",
    title: "Create Verified Profile",
    desc: "Build your standardized profile detailing experience, skills, and work preferences.",
    detail: "Showcase vocational trades, diplomas, or degrees without exposing private identity documents.",
    icon: <UserCheck size={22} className="text-[#108A00]" />
  },
  {
    num: "02",
    title: "Add Skills & Evidence",
    desc: "Upload certifications, licenses, and previous project references for review.",
    detail: "Distinguish verified identity and skill competencies with official badge indicators.",
    icon: <FileBadge size={22} className="text-[#108A00]" />
  },
  {
    num: "03",
    title: "Find & Apply to Jobs",
    desc: "Match with domestic companies and vetted international overseas contracts.",
    detail: "Filter opportunities by work type, currency, relocation support, and company credentials.",
    icon: <Search size={22} className="text-[#108A00]" />
  },
  {
    num: "04",
    title: "Track & Get Deployed",
    desc: "Receive interview invites, track review status, and finalize verified contracts.",
    detail: "Access pre-deployment checklists, legal agreements, and direct employer communications.",
    icon: <CheckCircle size={22} className="text-[#108A00]" />
  }
];

const employerSteps: Step[] = [
  {
    num: "01",
    title: "Register Company Profile",
    desc: "Set up verified employer credentials and enterprise documentation.",
    detail: "Ensure direct employer authenticity for domestic projects or cross-border recruitment.",
    icon: <Building2 size={22} className="text-[#108A00]" />
  },
  {
    num: "02",
    title: "Publish Job Vacancies",
    desc: "Define trade requirements, certifications, salary brackets, and work locations.",
    detail: "Standardized job templates ensure qualified applicant responses without noise.",
    icon: <FilePlus size={22} className="text-[#108A00]" />
  },
  {
    num: "03",
    title: "Screen & Shortlist Talent",
    desc: "Review pre-vetted candidate credentials, practical experience, and test scores.",
    detail: "Manage candidates through a visual hiring pipeline: New, Shortlisted, and Interview.",
    icon: <Users size={22} className="text-[#108A00]" />
  },
  {
    num: "04",
    title: "Hire & Deploy with Confidence",
    desc: "Conduct structured interviews, issue job offers, and initiate visa pathways.",
    detail: "Coordinate logistics, mobility assistance, and secure contracts with full transparency.",
    icon: <Briefcase size={22} className="text-[#108A00]" />
  }
];

export default function HowItWorks() {
  const [activeTab, setActiveTab] = useState<'talent' | 'employer'>('talent');
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll tracking for bidirectional flow: line goes down on scroll down, backward on scroll up
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  const lineHeight = useTransform(scrollYProgress, [0, 0.95], ["0%", "100%"]);

  const steps = activeTab === 'talent' ? talentSteps : employerSteps;

  return (
    <section id="how-it-works" ref={containerRef} className="py-20 sm:py-28 bg-[#F7F9F7]/60 relative z-10 overflow-hidden border-t border-[#DCE5DA]/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with Kinetic Typography */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-3">
            Interactive Journey
          </div>
          <div>
            <KineticText
              tag="h2"
              text="Simple Process. Transparent Opportunities."
              highlightWord="Opportunities."
              highlightClass="text-[#108A00]"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight justify-center"
            />
          </div>
          <p className="text-sm sm:text-base text-[#526057] mt-3">
            Scroll down to watch the guided conduit flow from initial onboarding to placement.
          </p>

          {/* Tab Selector */}
          <div className="inline-flex p-1.5 bg-white rounded-2xl border border-[#DCE5DA] mt-8 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('talent')}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all focus:outline-none ${
                activeTab === 'talent'
                  ? 'bg-[#EFF8EC] text-[#108A00] shadow-[0_2px_8px_rgba(23,33,27,0.06)] border border-[#108A00]/20'
                  : 'text-[#526057] hover:text-[#17211B]'
              }`}
            >
              For Job Seekers & Talent
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('employer')}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all focus:outline-none ${
                activeTab === 'employer'
                  ? 'bg-[#EFF8EC] text-[#108A00] shadow-[0_2px_8px_rgba(23,33,27,0.06)] border border-[#108A00]/20'
                  : 'text-[#526057] hover:text-[#17211B]'
              }`}
            >
              For Employers & Companies
            </button>
          </div>
        </div>

        {/* 3D Flowing Timeline Container */}
        <div className="relative pt-6 pb-6">
          
          {/* Background Connecting Line Track */}
          <div className="absolute left-6 md:left-1/2 top-4 bottom-4 w-1 bg-[#DCE5DA] transform md:-translate-x-1/2 rounded-full" />
          
          {/* Active Flowing Line (Bidirectional: animates forward on scroll down, backward on scroll up) */}
          <motion.div 
            style={{ height: lineHeight }}
            className="absolute left-6 md:left-1/2 top-4 w-1 bg-gradient-to-b from-[#14A800] via-[#108A00] to-[#0B6B00] transform md:-translate-x-1/2 origin-top rounded-full shadow-[0_0_14px_rgba(16,138,0,0.6)] z-0"
          />

          {/* Timeline Steps */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-12 sm:space-y-16 relative z-10"
            >
              {steps.map((step, index) => {
                const isEven = index % 2 === 0;

                return (
                  <div
                    key={step.num}
                    className="relative flex flex-col md:flex-row items-center md:justify-between w-full"
                  >
                    
                    {/* Left Desktop Card (Even Steps: 01, 03) */}
                    <div className={`hidden md:block w-5/12 ${isEven ? 'text-right pr-10' : 'invisible'}`}>
                      <motion.div
                        initial={{ opacity: 0, x: -35, rotateY: 10 }}
                        whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                        viewport={{ once: false, margin: "-80px" }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        whileHover={{ y: -4, rotateY: -2 }}
                        className="bg-white p-6 rounded-2xl shadow-[0_8px_24px_rgba(23,33,27,0.06)] border border-[#DCE5DA] hover:border-[#108A00]/40 transition-all text-left group"
                      >
                        <div className="flex items-center justify-between mb-3 border-b border-[#DCE5DA]/50 pb-2.5">
                          <span className="text-xs font-bold tracking-wider uppercase text-[#108A00] bg-[#EFF8EC] px-2.5 py-0.5 rounded-md">
                            Phase {step.num}
                          </span>
                          <span className="text-xs font-medium text-[#526057]">Step {index + 1} of 4</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#17211B] mb-1.5 group-hover:text-[#108A00] transition-colors">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#526057] mb-3 leading-relaxed">
                          {step.desc}
                        </p>
                        <div className="pt-2.5 border-t border-[#DCE5DA]/50 text-[11px] text-[#526057] font-medium leading-normal bg-[#F7F9F7] p-2.5 rounded-xl">
                          {step.detail}
                        </div>
                      </motion.div>
                    </div>

                    {/* Center Node (3D Circle placed on the line with glowing halo) */}
                    <div className="absolute left-6 md:left-1/2 transform -translate-x-1/2 flex items-center justify-center z-20">
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: false, margin: "-60px" }}
                        transition={{ type: "spring", stiffness: 220, damping: 18 }}
                        whileHover={{ scale: 1.15, rotateZ: 8 }}
                        className="w-13 h-13 bg-white border-2 border-[#108A00]/30 rounded-2xl flex items-center justify-center shadow-[0_6px_20px_rgba(16,138,0,0.22)] text-[#108A00] relative group cursor-pointer"
                      >
                        <div className="absolute inset-0 rounded-2xl bg-[#EFF8EC] opacity-70 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 flex items-center justify-center">
                          {step.icon}
                        </div>
                        <span className="absolute -top-2 -right-2 bg-[#108A00] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                          {index + 1}
                        </span>
                      </motion.div>
                    </div>

                    {/* Right Desktop Card (Odd Steps: 02, 04) & Mobile Card (All Steps) */}
                    <div className={`w-full pl-16 md:pl-0 md:w-5/12 ${isEven ? 'md:invisible' : 'md:text-left md:pl-10'}`}>
                      <motion.div
                        initial={{ opacity: 0, x: 35, rotateY: -10 }}
                        whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                        viewport={{ once: false, margin: "-80px" }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        whileHover={{ y: -4, rotateY: 2 }}
                        className="bg-white p-6 rounded-2xl shadow-[0_8px_24px_rgba(23,33,27,0.06)] border border-[#DCE5DA] hover:border-[#108A00]/40 transition-all text-left group"
                      >
                        <div className="flex items-center justify-between mb-3 border-b border-[#DCE5DA]/50 pb-2.5">
                          <span className="text-xs font-bold tracking-wider uppercase text-[#108A00] bg-[#EFF8EC] px-2.5 py-0.5 rounded-md">
                            Phase {step.num}
                          </span>
                          <span className="text-xs font-medium text-[#526057]">Step {index + 1} of 4</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#17211B] mb-1.5 group-hover:text-[#108A00] transition-colors">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#526057] mb-3 leading-relaxed">
                          {step.desc}
                        </p>
                        <div className="pt-2.5 border-t border-[#DCE5DA]/50 text-[11px] text-[#526057] font-medium leading-normal bg-[#F7F9F7] p-2.5 rounded-xl">
                          {step.detail}
                        </div>
                      </motion.div>
                    </div>

                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>

        </div>

        {/* Footer Guidance */}
        <div className="mt-12 text-center text-xs text-[#526057]">
          <span>Bidirectional animated progression reflects authenticated user stages across the platform.</span>
        </div>

      </div>
    </section>
  );
}
