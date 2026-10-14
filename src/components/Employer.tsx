import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, ArrowRight, UserCheck, Clock } from 'lucide-react';

export default function Employer() {
  const benefits = [
    "Post standardized job requirements across trades & engineering disciplines",
    "Screen pre-vetted candidates with validated credentials and background checks",
    "Visual pipeline to manage applicant stages: New, Shortlisted, and Interview",
    "Direct interview coordination and standardized contract workflows",
    "Compliance and cross-border relocation guidance for overseas hires"
  ];

  return (
    <section className="py-16 sm:py-20 bg-[#F7F9F7] overflow-hidden border-b border-[#DCE5DA]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Copy Column (6 cols) */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-3">
              For Employers & Enterprises
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] mb-5 tracking-tight leading-tight">
              Hire Verified Talent.<br />
              <span className="text-[#108A00]">Streamline Your Pipeline.</span>
            </h2>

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
                className="bg-[#108A00] hover:bg-[#0B6B00] text-white px-7 py-3 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-sm flex items-center gap-2 text-sm"
              >
                <span>Browse Qualified Talent</span>
                <ArrowRight size={16} />
              </a>
              <span className="text-xs text-[#526057]">Employer verification required before hiring</span>
            </div>
          </div>

          {/* Right Visual Column - Illustrative Pipeline Panel (6 cols) */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-[500px] bg-white rounded-2xl shadow-[0_16px_36px_rgba(23,33,27,0.08)] border border-[#DCE5DA] overflow-hidden relative"
            >
              {/* Window Header */}
              <div className="bg-[#F7F9F7] px-4 py-3 border-b border-[#DCE5DA] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DCE5DA]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DCE5DA]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DCE5DA]" />
                  <span className="text-xs font-semibold text-[#17211B] ml-2">
                    Hiring Pipeline Overview
                  </span>
                </div>
                <span className="text-[10px] text-[#526057] bg-white px-2 py-0.5 rounded border border-[#DCE5DA]">
                  Illustrative Preview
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

              {/* 3 Pipeline Columns */}
              <div className="p-4 bg-[#F7F9F7]/60 grid grid-cols-3 gap-2.5 text-xs">
                {/* Column 1: New */}
                <div className="bg-white p-2.5 rounded-xl border border-[#DCE5DA]/70">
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

                {/* Column 2: Shortlisted (Second 3D depth moment) */}
                <motion.div
                  initial={{ scale: 0.96 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="bg-white p-2.5 rounded-xl border-2 border-[#108A00]/40 shadow-sm"
                >
                  <div className="flex justify-between items-center mb-2 pb-1 border-b border-[#DCE5DA]/40">
                    <span className="font-bold text-[#108A00] text-[11px]">Shortlisted</span>
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[10px] font-bold px-1.5 py-0.5 rounded">5</span>
                  </div>
                  
                  {/* Highlighted Candidate Card */}
                  <div className="p-2 bg-[#EFF8EC] rounded-lg border border-[#108A00]/30 text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#17211B]">Tariq Ahmed</span>
                      <ShieldCheck size={12} className="text-[#108A00]" />
                    </div>
                    <p className="text-[10px] text-[#526057]">HVAC & Industrial</p>
                    <div className="flex items-center gap-1 text-[9px] text-[#108A00] font-semibold">
                      <UserCheck size={10} /> Trade Vetted
                    </div>
                  </div>
                </motion.div>

                {/* Column 3: Interview */}
                <div className="bg-white p-2.5 rounded-xl border border-[#DCE5DA]/70">
                  <div className="flex justify-between items-center mb-2 pb-1 border-b border-[#DCE5DA]/40">
                    <span className="font-bold text-[#526057] text-[11px]">Interview</span>
                    <span className="bg-[#F7F9F7] text-[10px] font-bold px-1.5 py-0.5 rounded">3</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="p-1.5 bg-[#F7F9F7] rounded border border-[#DCE5DA]/50 text-[10px]">
                      <p className="font-semibold text-[#17211B]">Kamran R.</p>
                      <p className="text-[#108A00] flex items-center gap-0.5 text-[9px]">
                        <Clock size={9} /> Tomorrow 11 AM
                      </p>
                    </div>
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
