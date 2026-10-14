import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';

const courses = [
  {
    title: "Advanced Electrician Training",
    institute: "Global Tech Institute",
    category: "Technical",
    duration: "12 Weeks",
    level: "Advanced",
    image: "bg-blue-100" // Placeholder class for visual variety
  },
  {
    title: "HVAC System Mastery",
    institute: "BuildPro Academy",
    category: "Mechanical",
    duration: "8 Weeks",
    level: "Intermediate",
    image: "bg-green-100"
  },
  {
    title: "Construction Safety OSHA 30",
    institute: "Safety First Org",
    category: "Safety",
    duration: "4 Weeks",
    level: "All Levels",
    image: "bg-yellow-100"
  },
  {
    title: "Modern Plumbing Techniques",
    institute: "TradeSkills Center",
    category: "Technical",
    duration: "10 Weeks",
    level: "Intermediate",
    image: "bg-purple-100"
  },
  {
    title: "Digital Literacy for Workers",
    institute: "FutureReady",
    category: "Digital",
    duration: "6 Weeks",
    level: "Beginner",
    image: "bg-red-100"
  }
];

export default function Training() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use scroll position to drive horizontal movement
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const xMove = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);

  return (
    <section ref={containerRef} className="py-24 bg-gray-50/50 overflow-hidden border-t border-gray-100 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Learn Skills That Improve Your <span className="text-primary">Opportunities.</span>
            </h2>
            <p className="text-gray-600">
              Discover courses and training from registered institutes to level up your career and stand out to employers.
            </p>
          </motion.div>
          <motion.button 
             initial={{ opacity: 0, x: 20 }}
             whileInView={{ opacity: 1, x: 0 }}
             viewport={{ once: true }}
             className="text-primary font-medium hover:text-primary-hover flex items-center gap-2 group whitespace-nowrap"
          >
            View All Courses <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>
      </div>

      {/* Horizontal Scrolling Carousel */}
      <div className="relative w-full">
        <motion.div 
          style={{ x: xMove }}
          className="flex gap-6 px-4 sm:px-6 lg:px-8 w-[200vw] lg:w-[150vw]"
        >
          {courses.map((course, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -10, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden w-80 shrink-0 flex flex-col transition-all duration-300"
            >
              {/* Image Placeholder */}
              <div className={`h-40 w-full ${course.image} relative overflow-hidden group`}>
                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors"></div>
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-800">
                  {course.category}
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <BookOpen size={14} /> {course.institute}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-4 line-clamp-2">{course.title}</h3>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Clock size={12} /> {course.duration}
                    </div>
                    <span className="text-xs font-medium text-gray-800">{course.level}</span>
                  </div>
                  <button className="text-primary text-sm font-medium hover:underline">Learn More</button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
