import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export default function FinalCTA() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  return (
    <section ref={containerRef} className="py-32 bg-green-50/50 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Your Next Opportunity <span className="text-primary">Starts Here.</span>
          </h2>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Join AllahDeen Global and connect with skilled people, businesses, jobs, projects and training opportunities today.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button className="bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full font-medium transition-all transform hover:scale-[1.03] shadow-lg shadow-primary/30">
              Create Account
            </button>
            <button className="bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-800 px-8 py-4 rounded-full font-medium transition-all transform hover:scale-[1.03] shadow-sm">
              Find Work
            </button>
             <button className="bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-800 px-8 py-4 rounded-full font-medium transition-all transform hover:scale-[1.03] shadow-sm">
              Find Talent
            </button>
          </div>
        </motion.div>
      </div>

      {/* Floating 3D Elements */}
      <motion.div 
        style={{ y: y1 }}
        className="absolute top-20 left-10 md:left-20 bg-white p-4 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 hidden lg:block rotate-12"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full"></div>
          <div>
            <div className="h-3 w-20 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 w-12 bg-gray-100 rounded"></div>
          </div>
        </div>
      </motion.div>

      <motion.div 
        style={{ y: y2 }}
        className="absolute bottom-20 right-10 md:right-20 bg-white p-4 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 hidden lg:block -rotate-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-lg"></div>
          <div>
            <div className="h-3 w-24 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 w-16 bg-gray-100 rounded"></div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
