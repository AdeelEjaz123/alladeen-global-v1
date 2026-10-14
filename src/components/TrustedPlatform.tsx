import { motion } from 'framer-motion';
import { Users, Building2, Building, GraduationCap, Briefcase, UserCheck } from 'lucide-react';

const categories = [
  { icon: <Users size={24} />, title: "Skilled Workers", desc: "Find matched jobs" },
  { icon: <Building2 size={24} />, title: "Employers", desc: "Hire top talent" },
  { icon: <Building size={24} />, title: "Companies", desc: "Manage large projects" },
  { icon: <GraduationCap size={24} />, title: "Training Institutes", desc: "Offer courses" },
  { icon: <Briefcase size={24} />, title: "Service Providers", desc: "Grow your business" },
  { icon: <UserCheck size={24} />, title: "Clients", desc: "Get projects done" },
];

export default function TrustedPlatform() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring" as const, stiffness: 50, damping: 20 }
    }
  };

  return (
    <section className="py-20 bg-gray-50/50 relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            One Platform. Multiple Opportunities.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-gray-600 max-w-2xl mx-auto"
          >
            A complete ecosystem designed to connect every piece of the professional puzzle.
          </motion.p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6"
        >
          {categories.map((category, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ 
                y: -8, 
                rotateX: 5,
                rotateY: 5,
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
              }}
              className="bg-white rounded-2xl p-6 text-center border border-gray-100 transition-colors hover:border-primary/30 flex flex-col items-center group cursor-pointer"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="w-12 h-12 rounded-full bg-gray-50 group-hover:bg-primary/10 text-gray-600 group-hover:text-primary flex items-center justify-center mb-4 transition-colors">
                {category.icon}
              </div>
              <h3 className="font-semibold text-gray-900 text-sm mb-1">{category.title}</h3>
              <p className="text-xs text-gray-500">{category.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
