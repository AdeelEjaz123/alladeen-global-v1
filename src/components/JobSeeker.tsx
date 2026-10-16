import { motion } from 'framer-motion';
import { CheckCircle2, TrendingUp, Award, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import KineticText from './KineticText';

export default function JobSeeker() {
  const features = [
    "Standardized skill verification & credential validation",
    "Direct matching with vetted Pakistani & international employers",
    "Clear compensation transparency in PKR, AED, SAR & USD",
    "Direct application tracking with real-time status updates",
    "Access to accredited trade & safety certification modules"
  ];

  return (
    <section className="py-20 sm:py-28 bg-white overflow-hidden border-t border-[#DCE5DA]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Visual - Twain-style Live Profile Simulation (6 cols) */}
          <div className="lg:col-span-6 relative h-[460px] flex items-center justify-center [perspective:1000px]">
            <div className="absolute inset-0 bg-[#EFF8EC]/60 rounded-3xl blur-2xl" />
            
            {/* Main Interactive Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 25, rotateY: 6 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[370px] bg-white rounded-2xl shadow-[0_20px_45px_rgba(23,33,27,0.10)] border border-[#DCE5DA] p-6 z-20 hover:shadow-[0_28px_60px_rgba(23,33,27,0.14)] transition-shadow"
            >
              <div className="flex items-center justify-between border-b border-[#DCE5DA]/60 pb-4 mb-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-13 h-13 rounded-full bg-[#EFF8EC] border-2 border-[#108A00] flex items-center justify-center font-bold text-[#108A00] text-base shadow-xs">
                    MA
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-bold text-[#17211B]">Muhammad Asif</h3>
                      <ShieldCheck size={14} className="text-[#108A00]" />
                    </div>
                    <p className="text-xs text-[#526057]">Certified Industrial Electrician</p>
                  </div>
                </div>
                <motion.span
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 15 }}
                  className="text-[10px] bg-[#EFF8EC] text-[#108A00] font-bold px-2.5 py-1 rounded-full border border-[#108A00]/20 flex items-center gap-1 shadow-xs"
                >
                  <Sparkles size={11} />
                  <span>Verified</span>
                </motion.span>
              </div>

              <div className="space-y-3.5">
                {/* Twain-style Animated Profile Strength Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs text-[#526057] mb-1.5">
                    <span className="font-semibold text-[#17211B]">Profile Completeness</span>
                    <span className="font-bold text-[#108A00]">92%</span>
                  </div>
                  <div className="h-2 w-full bg-[#F7F9F7] rounded-full overflow-hidden border border-[#DCE5DA]">
                    <motion.div
                      initial={{ width: "0%" }}
                      whileInView={{ width: "92%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-[#14A800] to-[#108A00] rounded-full shadow-xs"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-[11px] font-semibold text-[#526057] uppercase tracking-wider block mb-2">
                    Verified Competencies
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {["High-Voltage Distribution", "PLC Control", "OSHA Safety"].map((skill, idx) => (
                      <motion.span
                        key={skill}
                        initial={{ opacity: 0, scale: 0.8, y: 5 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + idx * 0.1, duration: 0.3 }}
                        className="text-[11px] bg-[#EFF8EC] text-[#108A00] px-2.5 py-1 rounded-md font-medium border border-[#108A00]/20 shadow-xs"
                      >
                        {skill}
                      </motion.span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DCE5DA]/60 flex items-center justify-between text-xs text-[#526057]">
                  <span>Status: <strong className="text-[#108A00]">Ready for GCC Deployment</strong></span>
                  <span className="text-[10px] text-[#526057] italic">Simulated Profile</span>
                </div>
              </div>
            </motion.div>

            {/* Floating Card 1: Job Match Pop-in */}
            <motion.div
              initial={{ opacity: 0, x: 30, y: -10 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -top-3 right-2 sm:right-6 z-30 bg-white/95 backdrop-blur-md rounded-xl shadow-[0_12px_28px_rgba(23,33,27,0.10)] border border-[#DCE5DA] p-3 flex items-center gap-3 w-52"
            >
              <div className="bg-[#EFF8EC] text-[#108A00] p-2 rounded-lg shrink-0 shadow-xs">
                <TrendingUp size={18} />
              </div>
              <div>
                <p className="text-[10px] text-[#526057] uppercase font-semibold">Matched Contract</p>
                <p className="text-xs font-bold text-[#17211B] leading-tight">Dubai Metro Project</p>
              </div>
            </motion.div>

            {/* Floating Card 2: Training Badge Pop-in */}
            <motion.div
              initial={{ opacity: 0, x: -30, y: 10 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -bottom-3 left-2 sm:left-6 z-30 bg-white/95 backdrop-blur-md rounded-xl shadow-[0_12px_28px_rgba(23,33,27,0.10)] border border-[#DCE5DA] p-3 flex items-center gap-3 w-56"
            >
              <div className="bg-amber-50 text-amber-600 p-2 rounded-lg shrink-0 shadow-xs">
                <Award size={18} />
              </div>
              <div>
                <p className="text-[10px] text-[#526057] uppercase font-semibold">Accredited Skill</p>
                <p className="text-xs font-bold text-[#17211B] leading-tight">Safety Cert. Level 2</p>
              </div>
            </motion.div>

          </div>

          {/* Right Copy Column (6 cols) */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-3">
              For Job Seekers & Professionals
            </div>
            
            <div className="mb-4">
              <KineticText
                tag="h2"
                text="Build Your Profile. Unlock Verified Opportunities."
                highlightWord="Opportunities."
                highlightClass="text-[#108A00]"
                className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight leading-tight"
              />
            </div>
            
            <p className="text-sm sm:text-base text-[#526057] mb-6 leading-relaxed">
              AllahDeen Global connects trade technicians, engineers, and digital specialists directly with certified domestic employers and international contractors.
            </p>

            <ul className="space-y-3 mb-8">
              {features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#17211B]">
                  <CheckCircle2 size={18} className="text-[#108A00] shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#jobs"
                className="bg-[#108A00] hover:bg-[#0B6B00] text-white px-7 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-[0_4px_14px_rgba(16,138,0,0.25)] flex items-center gap-2 text-sm"
              >
                <span>Explore Opportunities</span>
                <ArrowRight size={16} />
              </a>
              <span className="text-xs text-[#526057]">Free profile registration for workers</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
