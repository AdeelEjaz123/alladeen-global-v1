import { motion, useScroll, useTransform } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { MapPin, Briefcase, Award, ShieldCheck, ArrowRight, Layers } from "lucide-react";
import KineticText from './KineticText';

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Scroll-linked 3D spatial expansion & flow line draw
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const scrollRotateX = useTransform(scrollYProgress, [0, 1], [0, 12]);
  const scrollRotateY = useTransform(scrollYProgress, [0, 1], [0, -10]);
  const scrollTranslateZFront = useTransform(scrollYProgress, [0, 1], [30, 80]);
  const scrollTranslateZBack = useTransform(scrollYProgress, [0, 1], [-20, -60]);
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  // Flow line path length animation
  const flowPathLength = useTransform(scrollYProgress, [0, 0.6], [0.15, 1]);

  useEffect(() => {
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
    <section
      ref={containerRef}
      className="relative pt-24 pb-14 lg:pt-28 lg:pb-24 overflow-hidden bg-gradient-to-b from-[#EFF8EC]/80 via-white to-white flex items-center"
    >
      {/* Background Soft Glows & Ambient Mesh */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden [perspective:1000px]">
        <div className="absolute -top-32 right-1/4 w-[600px] h-[600px] bg-[#14A800]/6 rounded-full blur-3xl transform -rotate-12" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 bg-green-100/50 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-[0.25] bg-[radial-gradient(#108A00_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_65%_40%,#000_70%,transparent_100%)]" />
      </div>

      {/* MKVision-style Organic Green Flow Conduit SVG linking Hero to Search */}
      <svg
        className="absolute top-1/2 left-0 right-0 w-full h-[600px] pointer-events-none z-10 hidden lg:block overflow-visible"
        viewBox="0 0 1440 600"
        fill="none"
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14A800" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#108A00" stopOpacity="1" />
            <stop offset="100%" stopColor="#108A00" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* Base faint track */}
        <path
          d="M 120 180 C 350 240, 520 120, 720 280 C 880 400, 1100 320, 1260 540"
          stroke="#DCE5DA"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          opacity="0.4"
        />

        {/* Animated glowing green flow line */}
        <motion.path
          d="M 120 180 C 350 240, 520 120, 720 280 C 880 400, 1100 320, 1260 540"
          stroke="url(#flowGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          filter="url(#glow)"
          style={{ pathLength: flowPathLength }}
        />
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Content Column (7 cols) */}
          <div className="lg:col-span-7 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DA] shadow-xs text-xs font-semibold text-[#108A00] mb-5"
            >
              <span className="w-2 h-2 rounded-full bg-[#108A00] animate-ping" />
              <Layers size={13} />
              <span>Fluid Verified Marketplace & Global Corridor</span>
            </motion.div>

            {/* Kinetic Typography Reveal */}
            <div className="mb-5">
              <KineticText
                tag="h1"
                text="The Trust-Engineered Global Workforce Gateway."
                highlightWord="Gateway."
                highlightClass="text-[#108A00] relative"
                className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[#17211B] leading-[1.12]"
              />
            </div>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
              className="text-lg sm:text-xl text-[#526057] mb-8 leading-relaxed max-w-xl font-normal"
            >
              Connecting trade-tested technicians & professionals to global employers with transparent salaries, verified employer visas, and zero middleman exploitation.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
            >
              <a
                href="#jobs"
                className="group relative bg-[#108A00] hover:bg-[#0B6B00] text-white px-6 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-[0_6px_20px_rgba(16,138,0,0.3)] flex items-center justify-center gap-2.5 text-base text-center overflow-hidden"
              >
                <span className="relative z-10">Find Verified Work</span>
                <span className="relative z-10 hidden sm:inline-block text-[11px] font-normal bg-white/20 px-2 py-0.5 rounded-full">
                  No Fees
                </span>
                <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </a>
              <a
                href="#talent"
                className="bg-white border border-[#DCE5DA] hover:border-[#108A00] text-[#17211B] hover:text-[#108A00] px-6 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-sm flex items-center justify-center gap-2.5 text-base text-center"
              >
                <span>Hire Pre-Vetted Talent</span>
                <span className="hidden sm:inline-block text-[11px] font-normal bg-[#EFF8EC] text-[#108A00] px-2 py-0.5 rounded-full">
                  72h Shortlists
                </span>
              </a>
            </motion.div>

            {/* Quick highlight pillars */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45 }}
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

          {/* Right 3D Spatial Canvas (5 cols) */}
          <div className="lg:col-span-5 relative h-[500px] w-full hidden lg:flex items-center justify-center [perspective:1200px]">
            <motion.div 
              style={{
                opacity: scrollOpacity,
                transformStyle: "preserve-3d"
              }}
              className="relative w-[480px] h-[430px]"
            >
              
              {/* Background Layer: Rear Job Card (Deep Z-Space) */}
              <motion.div
                style={{
                  z: scrollTranslateZBack,
                  rotateX: scrollRotateX,
                  rotateY: scrollRotateY,
                  transformStyle: "preserve-3d"
                }}
                animate={{
                  x: 35 + mousePosition.x * 12,
                  y: -30 + mousePosition.y * 10,
                  rotateZ: 2,
                }}
                transition={{ type: "spring", stiffness: 70, damping: 25 }}
                className="absolute right-0 top-2 z-10 bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-[0_16px_36px_rgba(23,33,27,0.12)] border border-[#DCE5DA] w-[310px]"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded-md">
                    Verified Opening
                  </span>
                  <span className="text-[11px] text-[#108A00] font-semibold bg-[#EFF8EC] px-1.5 py-0.5 rounded">Visa Sponsored</span>
                </div>
                <div className="flex items-start gap-3 mb-2.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-xs">
                    <Briefcase size={18} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17211B] text-sm leading-snug">Industrial Automation Tech</h4>
                    <p className="text-xs text-[#526057]">Apex Infrastructure Ltd • Jubail, KSA</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#DCE5DA]/60">
                  <span className="font-bold text-[#17211B]">$2,400 / month</span>
                  <span className="text-[#108A00] font-medium text-[11px]">Direct Hire • Housing Inc.</span>
                </div>
              </motion.div>

              {/* Central Foreground Card: Candidate Profile */}
              <motion.div
                style={{
                  z: scrollTranslateZFront,
                  rotateX: scrollRotateX,
                  rotateY: scrollRotateY,
                  transformStyle: "preserve-3d"
                }}
                animate={{
                  rotateX: mousePosition.y * -4,
                  rotateY: mousePosition.x * 4,
                  x: mousePosition.x * 10,
                  y: mousePosition.y * 10,
                }}
                transition={{ type: "spring", stiffness: 85, damping: 20 }}
                className="absolute left-6 top-20 z-20 bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-[0_24px_50px_rgba(23,33,27,0.16)] border border-[#DCE5DA] w-[340px]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#108A00]/20 to-[#EFF8EC] flex items-center justify-center font-bold text-[#108A00] text-lg border-2 border-white shadow-sm">
                      MT
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-[#17211B] text-base">Muhammad Tariq</h3>
                        <span className="inline-flex items-center text-[10px] bg-[#EFF8EC] text-[#108A00] font-semibold px-1.5 py-0.5 rounded-full gap-0.5" title="Identity and qualifications verified">
                          <ShieldCheck size={11} /> Verified
                        </span>
                      </div>
                      <p className="text-xs text-[#526057]">Senior Industrial Electrician</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded-md">Score: 94%</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[11px] font-medium px-2 py-0.5 rounded-md">PLC Programming</span>
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[11px] font-medium px-2 py-0.5 rounded-md">NVQ Level 3</span>
                    <span className="bg-[#EFF8EC] text-[#108A00] text-[11px] font-medium px-2 py-0.5 rounded-md">OSHA 30 Certified</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#526057] border-t border-[#DCE5DA]/70 pt-3">
                  <div className="flex items-center gap-1">
                    <MapPin size={13} className="text-[#108A00]" />
                    <span>Lahore → Riyadh Ready</span>
                  </div>
                  <div className="font-semibold text-[#108A00] bg-green-50 px-2 py-0.5 rounded-md">
                    Deployment Ready
                  </div>
                </div>
              </motion.div>

              {/* Lower Layer: Training / Certificate Badge */}
              <motion.div
                style={{
                  transformStyle: "preserve-3d"
                }}
                animate={{
                  x: -15 + mousePosition.x * -8,
                  y: 40 + mousePosition.y * -8,
                  rotateZ: -1.5,
                }}
                transition={{ type: "spring", stiffness: 75, damping: 25 }}
                className="absolute left-2 bottom-2 z-30 bg-white/95 backdrop-blur-md rounded-xl p-3.5 shadow-[0_16px_36px_rgba(23,33,27,0.12)] border border-[#DCE5DA] w-[260px] flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#108A00] flex items-center justify-center shrink-0 shadow-xs">
                  <Award size={20} />
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-[#17211B] leading-tight">OSHA & Safety Level 2</h5>
                  <p className="text-[11px] text-[#526057] mt-0.5">Accredited Course Module</p>
                </div>
              </motion.div>

            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
