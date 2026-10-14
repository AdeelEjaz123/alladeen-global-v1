import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { CheckCircle2, Users, LayoutDashboard, Clock } from 'lucide-react';

export default function Employer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const scaleDashboard = useTransform(scrollYProgress, [0, 1], [0.95, 1.05]);
  const yDashboard = useTransform(scrollYProgress, [0, 1], [50, -30]);

  const features = [
    "Post jobs & track applications",
    "Filter verified candidates",
    "Manage multiple projects",
    "Communicate and collaborate",
    "Streamline hiring process"
  ];

  return (
    <section ref={containerRef} className="py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col-reverse lg:flex-row items-center gap-16">
          
          {/* Left Content */}
          <div className="w-full lg:w-1/2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                Find the Right People<br />
                <span className="text-primary">for the Right Work.</span>
              </h2>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Empower your business with top-tier talent. Manage postings, review applications, and track project progress from a comprehensive dashboard.
              </p>

              <ul className="space-y-4 mb-8">
                {features.map((feature, idx) => (
                  <motion.li 
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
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

              <button className="bg-white border-2 border-primary text-primary hover:bg-primary/5 px-8 py-3 rounded-full font-medium transition-all transform hover:scale-[1.03]">
                Post a Job Now
              </button>
            </motion.div>
          </div>

          {/* Right Visual - Dashboard Interface */}
          <div className="w-full lg:w-1/2 relative h-[500px] perspective-1000 flex items-center justify-center">
            <motion.div
              style={{ scale: scaleDashboard, y: yDashboard }}
              className="relative w-full max-w-[500px] bg-white rounded-2xl shadow-2xl shadow-gray-200/60 border border-gray-100 overflow-hidden z-20"
            >
              {/* Dashboard Header */}
              <div className="bg-gray-50 border-b border-gray-100 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LayoutDashboard size={18} className="text-gray-500" />
                  <span className="font-semibold text-gray-700 text-sm">Employer Dashboard</span>
                </div>
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
              </div>

              {/* Dashboard Content */}
              <div className="p-6">
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <h4 className="text-xl font-bold text-gray-900">Active Jobs</h4>
                    <p className="text-sm text-gray-500">2 open positions</p>
                  </div>
                  <button className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-sm font-medium">View All</button>
                </div>

                {/* Job Row 1 */}
                <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
                  <div className="flex justify-between items-start mb-3">
                    <h5 className="font-semibold text-gray-900">Senior React Developer</h5>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-medium">Active</span>
                  </div>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1"><Users size={14} /> 12 Applicants</div>
                    <div className="flex items-center gap-1"><Clock size={14} /> 2d ago</div>
                  </div>
                </div>

                {/* Job Row 2 */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex justify-between items-start mb-3">
                    <h5 className="font-semibold text-gray-900">UX/UI Designer</h5>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-medium">Active</span>
                  </div>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1"><Users size={14} /> 8 Applicants</div>
                    <div className="flex items-center gap-1"><Clock size={14} /> 5d ago</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Background floating elements */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="absolute -right-6 top-1/4 w-32 h-32 bg-primary/5 rounded-full blur-2xl z-10"
            />
          </div>

        </div>
      </div>
    </section>
  );
}
