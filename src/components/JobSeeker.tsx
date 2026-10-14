import { motion } from 'framer-motion';
import { CheckCircle2, TrendingUp, Award, ShieldCheck, ArrowRight } from 'lucide-react';

export default function JobSeeker() {
  const features = [
    "Standardized skill verification & credential validation",
    "Direct matching with vetted Pakistani & international employers",
    "Clear compensation transparency in PKR, AED, SAR & USD",
    "Direct application tracking with real-time status updates",
    "Access to accredited trade & safety certification modules"
  ];

  return (
    <section className="py-16 sm:py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Visual - Illustrative Profile Composition (6 cols) */}
          <div className="lg:col-span-6 relative h-[440px] flex items-center justify-center">
            <div className="absolute inset-0 bg-[#EFF8EC]/50 rounded-3xl blur-2xl" />
            
            {/* Main Illustrative Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative w-full max-w-[360px] bg-white rounded-2xl shadow-[0_16px_36px_rgba(23,33,27,0.08)] border border-[#DCE5DA] p-6 z-20"
            >
              <div className="flex items-center justify-between border-b border-[#DCE5DA]/60 pb-4 mb-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-13 h-13 rounded-full bg-[#EFF8EC] border-2 border-[#108A00] flex items-center justify-center font-bold text-[#108A00] text-base">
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
                <span className="text-[10px] bg-[#EFF8EC] text-[#108A00] font-semibold px-2 py-0.5 rounded-full">
                  Verified
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-[#526057] mb-1">
                    <span className="font-medium">Profile Completeness</span>
                    <span className="font-bold text-[#108A00]">92%</span>
                  </div>
                  <div className="h-2 w-full bg-[#F7F9F7] rounded-full overflow-hidden border border-[#DCE5DA]">
                    <div className="h-full bg-[#108A00] w-[92%] rounded-full transition-all duration-700" />
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-[11px] font-semibold text-[#526057] uppercase tracking-wider block mb-1.5">
                    Verified Competencies
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] bg-[#EFF8EC] text-[#108A00] px-2.5 py-0.5 rounded-md font-medium">
                      High-Voltage Distribution
                    </span>
                    <span className="text-[11px] bg-[#EFF8EC] text-[#108A00] px-2.5 py-0.5 rounded-md font-medium">
                      PLC Control
                    </span>
                    <span className="text-[11px] bg-[#EFF8EC] text-[#108A00] px-2.5 py-0.5 rounded-md font-medium">
                      OSHA Safety
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DCE5DA]/60 flex items-center justify-between text-xs text-[#526057]">
                  <span>Status: <strong className="text-[#108A00]">Ready for GCC Deployment</strong></span>
                  <span className="text-[10px] text-[#526057] italic">Illustrative profile</span>
                </div>
              </div>
            </motion.div>

            {/* Floating Card 1: Job Match */}
            <motion.div
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="absolute -top-2 right-2 sm:right-6 z-30 bg-white rounded-xl shadow-[0_10px_25px_rgba(23,33,27,0.08)] border border-[#DCE5DA] p-3 flex items-center gap-3 w-52"
            >
              <div className="bg-[#EFF8EC] text-[#108A00] p-2 rounded-lg shrink-0">
                <TrendingUp size={18} />
              </div>
              <div>
                <p className="text-[10px] text-[#526057] uppercase font-semibold">Matched Contract</p>
                <p className="text-xs font-bold text-[#17211B] leading-tight">Dubai Metro Project</p>
              </div>
            </motion.div>

            {/* Floating Card 2: Training Badge */}
            <motion.div
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="absolute -bottom-2 left-2 sm:left-6 z-30 bg-white rounded-xl shadow-[0_10px_25px_rgba(23,33,27,0.08)] border border-[#DCE5DA] p-3 flex items-center gap-3 w-56"
            >
              <div className="bg-amber-50 text-amber-600 p-2 rounded-lg shrink-0">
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
            
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] mb-5 tracking-tight leading-tight">
              Build Your Profile.<br />
              <span className="text-[#108A00]">Unlock Verified Opportunities.</span>
            </h2>
            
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
                className="bg-[#108A00] hover:bg-[#0B6B00] text-white px-7 py-3 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-sm flex items-center gap-2 text-sm"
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
