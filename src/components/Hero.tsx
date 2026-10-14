import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { MapPin, Star, Briefcase } from "lucide-react";

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Calculate normalized mouse position (-1 to 1)
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Parallax scroll effects
  const yBackground = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const yForeground = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);

  return (
    <div ref={containerRef} className="relative min-h-screen pt-32 pb-20 overflow-hidden bg-white flex items-center">
      {/* Background Subtle Gradient & Shapes */}
      <motion.div 
        style={{ y: yBackground }}
        className="absolute inset-0 z-0 pointer-events-none"
      >
        <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl opacity-60"></div>
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-green-100/40 rounded-full blur-3xl"></div>
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjAsIDE2OCwgMCwgMC4wNSkiLz48L3N2Zz4=')] opacity-50 mask-image:linear-gradient(to_bottom,white,transparent)"></div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          {/* Left Content */}
          <motion.div 
            style={{ opacity, scale }}
            className="max-w-2xl"
          >
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-tight mb-6"
            >
              Connect Skills With <span className="text-primary">Real Opportunities.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="text-xl text-gray-600 mb-10 leading-relaxed max-w-lg"
            >
              AllahDeen Global connects skilled workers, professionals, businesses and training providers through one powerful digital platform.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <button className="bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full font-medium transition-all transform hover:scale-[1.03] shadow-md shadow-primary/20 flex items-center justify-center gap-2">
                Find Work
              </button>
              <button className="bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-800 px-8 py-4 rounded-full font-medium transition-all transform hover:scale-[1.03] shadow-sm flex items-center justify-center gap-2">
                Find Talent
              </button>
            </motion.div>
          </motion.div>

          {/* Right 3D Composition */}
          <div className="relative h-[600px] w-full perspective-1000 hidden lg:block">
            <motion.div 
              style={{ y: yForeground }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {/* Central Worker Profile Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotateY: 15 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  rotateX: mousePosition.y * -5,
                  rotateY: mousePosition.x * 5,
                }}
                transition={{ 
                  duration: 0.8, 
                  delay: 0.3,
                  rotateX: { type: "spring", stiffness: 50, damping: 20 },
                  rotateY: { type: "spring", stiffness: 50, damping: 20 }
                }}
                className="absolute z-30 bg-white rounded-2xl p-6 shadow-2xl shadow-gray-200/50 w-72 border border-gray-100"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden">
                     {/* Placeholder for worker image */}
                     <div className="w-full h-full bg-gradient-to-tr from-primary/20 to-green-300/20" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">David M.</h3>
                    <p className="text-sm text-gray-500">Senior Electrician</p>
                  </div>
                </div>
                <div className="flex gap-2 mb-4">
                  <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded-md">Industrial</span>
                  <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded-md">HVAC</span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-600 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-yellow-400 fill-current" /> 4.9
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={14} /> Dubai
                  </div>
                </div>
              </motion.div>

              {/* Background Job Card */}
              <motion.div
                initial={{ opacity: 0, x: 50, y: -50, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  x: 80 + mousePosition.x * 15, 
                  y: -60 + mousePosition.y * 15,
                  scale: 0.9 
                }}
                transition={{ duration: 1, delay: 0.5 }}
                className="absolute z-20 bg-white rounded-xl p-5 shadow-xl shadow-gray-200/40 w-64 border border-gray-100"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <Briefcase size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm">Site Supervisor</h4>
                    <p className="text-xs text-gray-500">TechCorp Build</p>
                  </div>
                </div>
                <div className="text-xs text-gray-600 mb-3 line-clamp-2">Looking for experienced supervisor for large commercial project.</div>
                <div className="font-medium text-sm text-gray-900">$45/hr</div>
              </motion.div>

              {/* Foreground Training Card */}
              <motion.div
                initial={{ opacity: 0, x: -60, y: 80, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  x: -100 + mousePosition.x * -10, 
                  y: 100 + mousePosition.y * -10,
                  scale: 1.05 
                }}
                transition={{ duration: 1, delay: 0.6 }}
                className="absolute z-40 bg-white rounded-xl p-4 shadow-2xl shadow-gray-200/60 w-56 border border-gray-100 flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center text-orange-500 shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm leading-tight">Safety Cert. Level 2</h4>
                  <p className="text-xs text-primary mt-1 font-medium">New Batch Starting</p>
                </div>
              </motion.div>
              
              {/* Floating Element - Notification */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1, y: mousePosition.y * -20 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="absolute top-1/4 right-0 z-50 bg-green-500 text-white p-3 rounded-full shadow-lg shadow-green-500/30 flex items-center justify-center"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
              </motion.div>

            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
