import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { UserPlus, Search, Handshake, TrendingUp } from 'lucide-react';

const steps = [
  {
    num: "01",
    title: "Create Your Profile",
    desc: "Build a professional profile highlighting your skills, experience, or business needs.",
    icon: <UserPlus size={24} />
  },
  {
    num: "02",
    title: "Find the Right Opportunity",
    desc: "Browse jobs, search for talent, or discover training courses matched to your goals.",
    icon: <Search size={24} />
  },
  {
    num: "03",
    title: "Connect & Collaborate",
    desc: "Communicate securely, manage projects, and finalize agreements directly on the platform.",
    icon: <Handshake size={24} />
  },
  {
    num: "04",
    title: "Grow Your Career or Business",
    desc: "Complete projects, earn ratings, learn new skills, and unlock better opportunities.",
    icon: <TrendingUp size={24} />
  }
];

export default function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  const lineHeight = useTransform(scrollYProgress, [0, 0.8], ["0%", "100%"]);

  return (
    <section ref={containerRef} className="py-24 bg-white relative z-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Simple Process. <span className="text-primary">Better Opportunities.</span>
          </motion.h2>
        </div>

        <div className="relative">
          {/* Connecting Line - Background */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-1 bg-gray-100 transform md:-translate-x-1/2"></div>
          
          {/* Connecting Line - Progress */}
          <motion.div 
            style={{ height: lineHeight }}
            className="absolute left-6 md:left-1/2 top-0 w-1 bg-primary transform md:-translate-x-1/2 origin-top"
          ></motion.div>

          {/* Steps */}
          <div className="space-y-12">
            {steps.map((step, index) => {
              const isEven = index % 2 === 0;
              
              // Each step's individual scroll progress for activation effect
              return (
                <div key={index} className="relative flex flex-col md:flex-row items-center md:justify-between w-full">
                  
                  {/* Left Side Content (Desktop) / Hidden on odd steps */}
                  <div className={`hidden md:block w-5/12 ${isEven ? 'text-right pr-8' : 'invisible'}`}>
                    <motion.div
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6 }}
                      className="bg-gray-50/80 p-6 rounded-2xl hover:shadow-lg transition-shadow border border-transparent hover:border-primary/20"
                    >
                      <span className="text-primary font-bold text-sm mb-2 block">Step {step.num}</span>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                      <p className="text-gray-600 text-sm">{step.desc}</p>
                    </motion.div>
                  </div>

                  {/* Center Node */}
                  <div className="absolute left-6 md:left-1/2 transform -translate-x-1/2 flex items-center justify-center z-10">
                    <motion.div 
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ type: "spring", stiffness: 200, damping: 15 }}
                      className="w-12 h-12 bg-white border-4 border-gray-100 rounded-full flex items-center justify-center shadow-md text-gray-400 transition-colors duration-500"
                    >
                      {step.icon}
                    </motion.div>
                  </div>

                  {/* Right Side Content (Desktop) / Mobile Content */}
                  <div className={`w-full pl-20 md:pl-0 md:w-5/12 ${isEven ? 'md:invisible' : 'md:text-left md:pl-8'}`}>
                    <motion.div
                      initial={{ opacity: 0, x: 30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6 }}
                      className="bg-gray-50/80 p-6 rounded-2xl hover:shadow-lg transition-shadow border border-transparent hover:border-primary/20"
                    >
                      <span className="text-primary font-bold text-sm mb-2 block">Step {step.num}</span>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                      <p className="text-gray-600 text-sm">{step.desc}</p>
                    </motion.div>
                  </div>
                  
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
