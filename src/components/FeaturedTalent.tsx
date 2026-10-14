import { motion } from 'framer-motion';
import { Star, MapPin, BadgeCheck } from 'lucide-react';

const talent = [
  { name: "Ahmed K.", role: "Lead Developer", rate: "$45/hr", rating: 4.9, jobs: 42, location: "Cairo, EG", skills: ["React", "Node.js", "AWS"], img: "bg-blue-100" },
  { name: "Maria S.", role: "Senior UX Designer", rate: "$55/hr", rating: 5.0, jobs: 28, location: "Madrid, ES", skills: ["Figma", "Research", "UI"], img: "bg-purple-100" },
  { name: "John D.", role: "Project Manager", rate: "$40/hr", rating: 4.8, jobs: 15, location: "London, UK", skills: ["Agile", "Scrum", "Jira"], img: "bg-green-100" },
  { name: "Fatima A.", role: "Financial Analyst", rate: "$35/hr", rating: 4.9, jobs: 31, location: "Dubai, UAE", skills: ["Excel", "Modeling", "Tax"], img: "bg-yellow-100" }
];

export default function FeaturedTalent() {
  return (
    <section className="py-24 bg-white relative">
      <div className="absolute inset-0 bg-primary/5 h-1/2 rounded-b-[50px] sm:rounded-b-[100px] z-0"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Hire Top Talent
          </motion.h2>
          <p className="text-gray-600 max-w-2xl mx-auto">Connect with skilled professionals ready to bring your projects to life.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {talent.map((person, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, type: "spring", stiffness: 50 }}
              whileHover={{ y: -10 }}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xl shadow-gray-200/40 relative group cursor-pointer"
            >
              <div className="flex flex-col items-center text-center mb-4">
                <div className={`w-20 h-20 rounded-full ${person.img} mb-4 relative`}>
                  <div className="absolute bottom-0 right-0 bg-white rounded-full p-0.5">
                     <BadgeCheck size={18} className="text-blue-500 fill-current" />
                  </div>
                </div>
                <h3 className="font-bold text-gray-900 text-lg group-hover:text-primary transition-colors">{person.name}</h3>
                <p className="text-sm text-gray-500">{person.role}</p>
              </div>

              <div className="flex justify-between items-center text-sm mb-4 bg-gray-50 p-2 rounded-lg">
                <div className="font-medium text-gray-900">{person.rate}</div>
                <div className="flex flex-col items-end">
                   <div className="flex items-center gap-1 text-gray-900 font-medium">
                     <Star size={14} className="text-yellow-400 fill-current" /> {person.rating}
                   </div>
                   <span className="text-[10px] text-gray-500">{person.jobs} jobs</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 justify-center mb-6">
                {person.skills.map(skill => (
                  <span key={skill} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex flex-col gap-3 mt-auto">
                 <div className="flex items-center justify-center gap-1 text-xs text-gray-500">
                    <MapPin size={14} /> {person.location}
                 </div>
                 <button className="w-full border-2 border-gray-200 text-gray-700 hover:border-primary hover:text-primary py-2 rounded-full text-sm font-medium transition-colors">
                   View Profile
                 </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
