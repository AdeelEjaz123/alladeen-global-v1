import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { MapPin, Briefcase, Award, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";

export default function Hero() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Only apply mouse tilt for non-touch pointers
    const mediaQuery = window.matchMedia('(pointer: fine)');
    if (!mediaQuery.matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section className="relative pt-24 pb-12 lg:pt-28 lg:pb-16 overflow-hidden bg-gradient-to-b from-[#EFF8EC]/60 via-white to-white flex items-center">
      {/* Background Soft Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 right-1/4 w-[500px] h-[500px] bg-[#14A800]/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-20 w-80 h-80 bg-green-100/40 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Content Column (7 cols) */}
          <div className="lg:col-span-7 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EFF8EC] border border-[#DCE5DA] text-xs font-semibold text-[#108A00] mb-5"
            >
              <Sparkles size={13} />
              <span>Verified Global Marketplace & Training Platform</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[#17211B] leading-[1.12] mb-5"
            >
              Connect Skills With <span className="text-[#108A00]">Real Opportunities.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
              className="text-lg sm:text-xl text-[#526057] mb-8 leading-relaxed max-w-xl font-normal"
            >
              Find work, connect with verified talent, and explore accredited training through AllahDeen Global across domestic and international markets.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
            >
              <a
                href="#jobs"
                className="bg-[#108A00] hover:bg-[#0B6B00] text-white px-7 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-[0_4px_14px_rgba(16,138,0,0.25)] flex items-center justify-center gap-2 text-base text-center"
              >
                <span>Find Work</span>
                <ArrowRight size={18} />
              </a>
              <a
                href="#talent"
                className="bg-white border border-[#DCE5DA] hover:border-[#108A00] text-[#17211B] hover:text-[#108A00] px-7 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-sm flex items-center justify-center gap-2 text-base text-center"
              >
                <span>Find Talent</span>
              </a>
            </motion.div>

            {/* Quick highlight pillars */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-8 pt-6 border-t border-[#DCE5DA]/70 flex flex-wrap items-center gap-6 text-xs text-[#526057]"
            >
              <div className="flex items-center gap-1.5 font-medium">
                <ShieldCheck size={16} className="text-[#108A00]" />
                <span>Identity & Skill Verification</span>
              </div>
              <div className="flex items-center gap-1.5 font-medium">
                <Briefcase size={16} className="text-[#108A00]" />
                <span>Verified Direct Employers</span>
              </div>
              <div className="flex items-center gap-1.5 font-medium">
                <Award size={16} className="text-[#108A00]" />
                <span>Accredited Skill Certifications</span>
              </div>
            </motion.div>
          </div>

          {/* Right 3D Visual Composition (5 cols) */}
          <div className="lg:col-span-5 relative h-[480px] w-full hidden lg:flex items-center justify-center perspective-[1000px]">
            <div className="relative w-[480px] h-[420px]">
              
              {/* Background Layer: Rear Job Card (layer depth shift) */}
              <motion.div
                animate={{
                  x: 35 + mousePosition.x * 6,
                  y: -30 + mousePosition.y * 6,
                  rotateZ: 2,
                }}
                transition={{ type: "spring", stiffness: 80, damping: 25 }}
                className="absolute right-0 top-2 z-10 bg-white rounded-2xl p-5 shadow-[0_10px_30px_rgba(23,33,27,0.08)] border border-[#DCE5DA] w-[310px]"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded-md">
                    Featured Opening
                  </span>
                  <span className="text-[11px] text-[#526057]">Full-Time</span>
                </div>
                <div className="flex items-start gap-3 mb-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <Briefcase size={18} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17211B] text-sm leading-snug">Site Supervisor — HVAC</h4>
                    <p className="text-xs text-[#526057]">Gulf Infrastructure Ltd • Dubai</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#DCE5DA]/60">
                  <span className="font-bold text-[#17211B]">AED 8,500 / month</span>
                  <span className="text-[#108A00] font-medium text-[11px]">3+ Yrs Exp</span>
                </div>
              </motion.div>

              {/* Central Foreground Card: Candidate Profile */}
              <motion.div
                animate={{
                  rotateX: mousePosition.y * -2.5,
                  rotateY: mousePosition.x * 2.5,
                  x: mousePosition.x * 8,
                  y: mousePosition.y * 8,
                }}
                transition={{ type: "spring", stiffness: 90, damping: 20 }}
                className="absolute left-6 top-20 z-20 bg-white rounded-2xl p-6 shadow-[0_16px_40px_rgba(23,33,27,0.12)] border border-[#DCE5DA] w-[340px]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#108A00]/20 to-[#EFF8EC] flex items-center justify-center font-bold text-[#108A00] text-lg border-2 border-white shadow-sm">
                      TA
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-[#17211B] text-base">Tariq Ahmed</h3>
                        <span className="inline-flex items-center text-[10px] bg-[#EFF8EC] text-[#108A00] font-semibold px-1.5 py-0.5 rounded-full gap-0.5" title="Identity and qualifications verified">
                          <ShieldCheck size={11} /> Verified
                        </span>
                      </div>
                      <p className="text-xs text-[#526057]">Industrial Automation Specialist</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[11px] font-medium px-2 py-0.5 rounded-md">PLC Programming</span>
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[11px] font-medium px-2 py-0.5 rounded-md">SCADA</span>
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[11px] font-medium px-2 py-0.5 rounded-md">Power Systems</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#526057] border-t border-[#DCE5DA]/70 pt-3">
                  <div className="flex items-center gap-1">
                    <MapPin size={13} className="text-[#108A00]" />
                    <span>Lahore, Pakistan</span>
                  </div>
                  <div className="font-medium text-[#108A00] bg-green-50 px-2 py-0.5 rounded">
                    Available for Work
                  </div>
                </div>
              </motion.div>

              {/* Lower Layer: Training / Certificate Badge */}
              <motion.div
                animate={{
                  x: -15 + mousePosition.x * -5,
                  y: 40 + mousePosition.y * -5,
                  rotateZ: -1,
                }}
                transition={{ type: "spring", stiffness: 80, damping: 25 }}
                className="absolute left-2 bottom-2 z-30 bg-white rounded-xl p-3.5 shadow-[0_12px_28px_rgba(23,33,27,0.08)] border border-[#DCE5DA] w-[260px] flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#108A00] flex items-center justify-center shrink-0">
                  <Award size={20} />
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-[#17211B] leading-tight">OSHA & Safety Level 2</h5>
                  <p className="text-[11px] text-[#526057] mt-0.5">Accredited Course Module</p>
                </div>
              </motion.div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
