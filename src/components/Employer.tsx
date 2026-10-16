import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2, ShieldCheck, ArrowRight, UserCheck, Clock, Sparkles } from 'lucide-react';
import KineticText from './KineticText';

export default function Employer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const panelRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [8, 0, -6]);
  const panelRotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-8, 0, 6]);

  const benefits = [
    "Post standardized job requirements across trades & engineering disciplines",
    "Screen pre-vetted candidates with validated credentials and background checks",
    "Visual pipeline to manage applicant stages: New, Shortlisted, and Interview",
    "Direct interview coordination and standardized contract workflows",
    "Compliance and cross-border relocation guidance for overseas hires"
  ];

  return (
    <section ref={containerRef} className="py-20 sm:py-28 bg-[#F7F9F7]/70 overflow-hidden border-b border-[#DCE5DA]/70 [perspective:1000px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Copy Column (6 cols) */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-3">
              For Employers & Enterprises
            </div>

            <div className="mb-4">
              <KineticText
                tag="h2"
                text="Hire Verified Talent. Streamline Your Pipeline."
                highlightWord="Pipeline."
                highlightClass="text-[#108A00]"
                className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight leading-tight"
              />
            </div>

            <p className="text-sm sm:text-base text-[#526057] mb-6 leading-relaxed">
              Connect directly with qualified technicians, site supervisors, and engineers without agency overhead. Review certified credentials and manage applicant pipelines with total clarity.
            </p>

            <ul className="space-y-3 mb-8">
              {benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#17211B]">
                  <CheckCircle2 size={18} className="text-[#108A00] shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#talent"
                className="bg-[#108A00] hover:bg-[#0B6B00] text-white px-7 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-[0_4px_14px_rgba(16,138,0,0.25)] flex items-center gap-2 text-sm"
              >
                <span>Browse Qualified Talent</span>
                <ArrowRight size={16} />
              </a>
              <span className="text-xs text-[#526057]">Employer verification required before hiring</span>
            </div>
          </div>

          {/* Right Visual Column - 3D Isometric Pipeline Panel (6 cols) */}
          <div className="lg:col-span-6 relative flex items-center justify-center [perspective:1200px]">
            <motion.div
              style={{
                rotateX: panelRotateX,
                rotateY: panelRotateY,
                transformStyle: "preserve-3d"
              }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[500px] bg-white rounded-2xl shadow-[0_20px_45px_rgba(23,33,27,0.12)] border border-[#DCE5DA] overflow-hidden relative"
            >
              {/* Window Header */}
              <div className="bg-[#F7F9F7] px-4 py-3 border-b border-[#DCE5DA] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DCE5DA]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DCE5DA]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DCE5DA]" />
                  <span className="text-xs font-semibold text-[#17211B] ml-2">
                    Live Applicant Management Simulator
                  </span>
                </div>
                <span className="text-[10px] text-[#108A00] bg-[#EFF8EC] font-semibold px-2 py-0.5 rounded border border-[#108A00]/20 flex items-center gap-1">
                  <Sparkles size={10} />
                  <span>Active Simulator</span>
                </span>
              </div>

              {/* Active Vacancy Strip */}
              <div className="p-4 border-b border-[#DCE5DA]/70 bg-white flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#17211B]">Lead HVAC Technician</h4>
                  <p className="text-xs text-[#526057]">Commercial Substation Project • 14 Applicants</p>
                </div>
                <span className="text-[11px] font-semibold text-[#108A00] bg-[#EFF8EC] px-2.5 py-1 rounded-full">
                  Active Listing
                </span>
              </div>

              {/* 3 Pipeline Columns in 3D Triptych */}
              <div className="p-4 bg-[#F7F9F7]/70 grid grid-cols-3 gap-2.5 text-xs [perspective:800px]">
                {/* Column 1: New */}
                <div 
                  className="bg-white p-2.5 rounded-xl border border-[#DCE5DA]/70 shadow-xs transition-transform"
                  style={{ transform: "rotateY(3deg)" }}
                >
                  <div className="flex justify-between items-center mb-2 pb-1 border-b border-[#DCE5DA]/40">
                    <span className="font-bold text-[#526057] text-[11px]">New</span>
                    <span className="bg-[#F7F9F7] text-[10px] font-bold px-1.5 py-0.5 rounded">6</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="p-1.5 bg-[#F7F9F7] rounded border border-[#DCE5DA]/50 text-[10px]">
                      <p className="font-semibold text-[#17211B]">Bilal K.</p>
                      <p className="text-[#526057]">5 Yrs • Karachi</p>
                    </div>
                    <div className="p-1.5 bg-[#F7F9F7] rounded border border-[#DCE5DA]/50 text-[10px]">
                      <p className="font-semibold text-[#17211B]">Sohail M.</p>
                      <p className="text-[#526057]">3 Yrs • Lahore</p>
                    </div>
                  </div>
                </div>

                {/* Column 2: Shortlisted (Elevated with Z-Depth and Twain pop-in) */}
                <motion.div
                  initial={{ scale: 0.95 }}
                  whileInView={{ scale: 1.03 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="bg-white p-2.5 rounded-xl border-2 border-[#108A00]/50 shadow-[0_8px_20px_rgba(16,138,0,0.15)] z-10"
                  style={{ transform: "translateZ(15px)" }}
                >
                  <div className="flex justify-between items-center mb-2 pb-1 border-b border-[#DCE5DA]/40">
                    <span className="font-bold text-[#108A00] text-[11px]">Shortlisted</span>
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[10px] font-bold px-1.5 py-0.5 rounded">5</span>
                  </div>
                  
                  {/* Highlighted Candidate Card with Slide Animation */}
                  <motion.div
                    initial={{ x: -10, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.35, duration: 0.4 }}
                    className="p-2 bg-[#EFF8EC] rounded-lg border border-[#108A00]/30 text-[11px] space-y-1 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#17211B]">Tariq Ahmed</span>
                      <ShieldCheck size={12} className="text-[#108A00]" />
                    </div>
                    <p className="text-[10px] text-[#526057]">HVAC & Industrial</p>
                    <div className="flex items-center gap-1 text-[9px] text-[#108A00] font-semibold">
                      <UserCheck size={10} /> Trade Vetted
                    </div>
                  </motion.div>
                </motion.div>

                {/* Column 3: Interview */}
                <div 
                  className="bg-white p-2.5 rounded-xl border border-[#DCE5DA]/70 shadow-xs transition-transform"
                  style={{ transform: "rotateY(-3deg)" }}
                >
                  <div className="flex justify-between items-center mb-2 pb-1 border-b border-[#DCE5DA]/40">
                    <span className="font-bold text-[#526057] text-[11px]">Interview</span>
                    <span className="bg-[#F7F9F7] text-[10px] font-bold px-1.5 py-0.5 rounded">3</span>
                  </div>
                  <div className="space-y-1.5">
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.45 }}
                      className="p-1.5 bg-[#F7F9F7] rounded border border-[#DCE5DA]/50 text-[10px]"
                    >
                      <p className="font-semibold text-[#17211B]">Kamran R.</p>
                      <p className="text-[#108A00] flex items-center gap-0.5 text-[9px] font-medium">
                        <Clock size={9} /> Tomorrow 11 AM
                      </p>
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* Bottom Notification */}
              <div className="p-3 bg-white border-t border-[#DCE5DA] flex items-center justify-between text-xs text-[#526057]">
                <span>Employer applicant review portal</span>
                <span className="font-semibold text-[#108A00]">3 candidates scheduled</span>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
