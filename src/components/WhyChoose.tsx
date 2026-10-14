import { motion } from 'framer-motion';
import { ShieldCheck, Star, BookOpenCheck, LockKeyhole, ClipboardList, Headset } from 'lucide-react';

const reasons = [
  { icon: <ShieldCheck size={28} />, title: "Verified Opportunities", desc: "Every job and business is vetted for safety." },
  { icon: <Star size={28} />, title: "Skilled Talent", desc: "Access a diverse pool of rated professionals." },
  { icon: <BookOpenCheck size={28} />, title: "Training Access", desc: "Continuous learning through certified partners." },
  { icon: <LockKeyhole size={28} />, title: "Secure Communication", desc: "End-to-end encrypted messaging system." },
  { icon: <ClipboardList size={28} />, title: "Project Management", desc: "Built-in tools to track progress and milestones." },
  { icon: <Headset size={28} />, title: "Business Support", desc: "24/7 assistance for platform users." },
];

export default function WhyChoose() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Why Choose AllahDeen Global
          </motion.h2>
          <div className="w-20 h-1 bg-primary mx-auto rounded-full"></div>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {reasons.map((reason, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-white rounded-2xl p-8 border border-gray-100 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all"
            >
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                {reason.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{reason.title}</h3>
              <p className="text-gray-600">{reason.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
