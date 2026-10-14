import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { CheckCircle2, TrendingUp, Award, Zap } from 'lucide-react';

export default function JobSeeker() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const yForeground = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const yBackground = useTransform(scrollYProgress, [0, 1], [0, 80]);

  const features = [
    "Build professional profiles",
    "Add skills and portfolios",
    "Browse global jobs",
    "Communicate directly",
    "Improve with training"
  ];

  return (
    <section ref={containerRef} className="py-24 bg-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          
          {/* Left Visual - 3D Worker Interface */}
          <div className="w-full lg:w-1/2 relative h-[500px] perspective-1000">
            <motion.div 
              style={{ y: yBackground }}
              className="absolute inset-0 bg-primary/5 rounded-full blur-3xl opacity-50"
            />
            
            {/* Main Profile Card */}
            <motion.div
              initial={{ opacity: 0, rotateY: -10, x: -30 }}
              whileInView={{ opacity: 1, rotateY: 0, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[340px] bg-white rounded-2xl shadow-xl border border-gray-100 p-6 z-20"
            >
              <div className="flex items-center gap-4 border-b border-gray-100 pb-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-blue-100" />
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Sarah Jenkins</h3>
                  <p className="text-sm text-gray-500">UI/UX Designer</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[85%] rounded-full"></div>
                </div>
                <p className="text-xs text-gray-500 text-right">Profile Strength: 85%</p>
                
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">Figma</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">Prototyping</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">Research</span>
                </div>
              </div>
            </motion.div>

            {/* Floating Cards */}
            <motion.div
              style={{ y: yForeground }}
              className="absolute top-10 right-10 z-30 bg-white rounded-xl shadow-lg border border-gray-100 p-4 flex items-center gap-3 w-48"
            >
              <div className="bg-green-100 text-primary p-2 rounded-lg">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-500">New Job Match</p>
                <p className="text-sm font-bold text-gray-900">Fintech Startup</p>
              </div>
            </motion.div>

            <motion.div
              style={{ y: yForeground, x: -30 }}
              className="absolute bottom-10 left-0 z-30 bg-white rounded-xl shadow-lg border border-gray-100 p-4 flex items-center gap-3 w-56"
            >
              <div className="bg-yellow-100 text-yellow-600 p-2 rounded-lg">
                <Award size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-500">Training Recommended</p>
                <p className="text-sm font-bold text-gray-900">Advanced Figma</p>
              </div>
            </motion.div>
            
             <motion.div
              style={{ y: yBackground, x: 20 }}
              className="absolute bottom-32 right-0 z-10 bg-white rounded-xl shadow-md border border-gray-100 p-3 flex items-center gap-2"
            >
              <div className="bg-blue-100 text-blue-600 p-1.5 rounded-lg">
                <Zap size={16} />
              </div>
              <p className="text-xs font-medium text-gray-800">Top Rated</p>
            </motion.div>
          </div>

          {/* Right Content */}
          <div className="w-full lg:w-1/2">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                Build Your Profile.<br />
                <span className="text-primary">Find Better Work.</span>
              </h2>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Stand out to top employers globally. Showcase your expertise, apply to high-quality jobs, and grow your career with continuous learning.
              </p>

              <ul className="space-y-4 mb-8">
                {features.map((feature, idx) => (
                  <motion.li 
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center gap-3 text-gray-700"
                  >
                    <CheckCircle2 size={20} className="text-primary flex-shrink-0" />
                    <span>{feature}</span>
                  </motion.li>
                ))}
              </ul>

              <button className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-full font-medium transition-all transform hover:scale-[1.03] shadow-md">
                Create Worker Profile
              </button>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
