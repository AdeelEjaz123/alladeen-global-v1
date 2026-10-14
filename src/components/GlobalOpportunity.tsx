import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export default function GlobalOpportunity() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1, 0.9]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.8, 1], [0, 1, 1, 0]);

  // Pseudo map points
  const points = [
    { x: "20%", y: "30%", type: "worker", delay: 0.1 },
    { x: "35%", y: "60%", type: "company", delay: 0.3 },
    { x: "50%", y: "40%", type: "training", delay: 0.5 },
    { x: "70%", y: "25%", type: "worker", delay: 0.2 },
    { x: "80%", y: "55%", type: "company", delay: 0.4 },
    { x: "65%", y: "70%", type: "project", delay: 0.6 },
  ];

  return (
    <section ref={containerRef} className="py-32 bg-gray-900 relative overflow-hidden">
      {/* Background Graphic - Abstract Map */}
      <motion.div 
        style={{ scale, opacity }}
        className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none"
      >
        {/* We use CSS shapes and borders to imply a global network instead of a literal complex SVG map to keep it abstract and clean */}
        <div className="w-[800px] h-[400px] border border-gray-700 rounded-[200px] relative">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[200px] border border-gray-700/50 rounded-[100px] rotate-12"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[200px] border border-gray-700/50 rounded-[100px] -rotate-12"></div>
          
          {/* Connection Lines (SVG) */}
          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
            <motion.path 
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 0.3 }}
              transition={{ duration: 2, ease: "easeInOut" }}
              d="M160 120 Q 300 50, 400 160 T 640 220"
              fill="none" 
              stroke="#14a800" 
              strokeWidth="1" 
              strokeDasharray="4 4"
            />
            <motion.path 
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 0.3 }}
              transition={{ duration: 2, delay: 0.5, ease: "easeInOut" }}
              d="M280 240 Q 400 350, 520 280 T 560 100"
              fill="none" 
              stroke="#14a800" 
              strokeWidth="1" 
              strokeDasharray="4 4"
            />
          </svg>

          {/* Points */}
          {points.map((point, idx) => (
             <motion.div
              key={idx}
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", delay: point.delay, duration: 0.8 }}
              className="absolute w-3 h-3 rounded-full bg-primary shadow-[0_0_15px_rgba(20,168,0,0.5)] z-10"
              style={{ left: point.x, top: point.y }}
            >
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded capitalize whitespace-nowrap opacity-0 transition-opacity hover:opacity-100 cursor-default">
                {point.type}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 text-center">
        <motion.h2 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight"
        >
          Connecting Talent, Businesses<br />
          <span className="text-primary">and Opportunities.</span>
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-xl text-gray-400 max-w-2xl mx-auto"
        >
          No matter where you are, AllahDeen Global bridges the gap between ambition and realization.
        </motion.p>
      </div>
    </section>
  );
}
