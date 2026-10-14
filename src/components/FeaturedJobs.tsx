import { motion } from 'framer-motion';
import { MapPin, Clock, Bookmark, ArrowRight } from 'lucide-react';

const jobs = [
  { title: "Senior Electrician", company: "PowerGrid Co.", location: "Dubai, UAE", budget: "$35 - $45 / hr", exp: "Expert", skills: ["Industrial", "HVAC", "Wiring"], time: "2h ago" },
  { title: "HVAC Technician", company: "Cooling Systems Ltd", location: "Riyadh, KSA", budget: "$3,000 / mo", exp: "Intermediate", skills: ["Maintenance", "Installation"], time: "5h ago" },
  { title: "Construction Supervisor", company: "BuildCorp", location: "Doha, Qatar", budget: "$5,500 / mo", exp: "Expert", skills: ["Management", "Safety", "Planning"], time: "1d ago" },
  { title: "Mobile App Developer", company: "TechNova", location: "Remote", budget: "$40 - $60 / hr", exp: "Intermediate", skills: ["React Native", "iOS", "Android"], time: "2d ago" }
];

export default function FeaturedJobs() {
  return (
    <section className="py-24 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Explore Opportunities</h2>
            <p className="text-gray-600">Find the latest jobs and projects matched to your skills.</p>
          </div>
          <button className="hidden md:flex text-primary font-medium hover:text-primary-hover items-center gap-2 group">
            Browse All Jobs <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {jobs.map((job, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -4, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
              className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-primary/30 transition-all flex flex-col cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 hover:text-primary transition-colors">{job.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{job.company}</p>
                </div>
                <button className="text-gray-400 hover:text-primary transition-colors p-2 rounded-full hover:bg-gray-50">
                  <Bookmark size={20} />
                </button>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6">
                <div className="flex items-center gap-1"><MapPin size={16} /> {job.location}</div>
                <div className="flex items-center gap-1 font-medium text-gray-900">{job.budget}</div>
                <div className="flex items-center gap-1 capitalize">{job.exp}</div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6 mt-auto">
                {job.skills.map(skill => (
                  <span key={skill} className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full font-medium">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex justify-between items-center border-t border-gray-100 pt-4 mt-auto">
                <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={14} /> Posted {job.time}</span>
                <button className="bg-primary/10 hover:bg-primary text-primary hover:text-white px-5 py-2 rounded-full text-sm font-medium transition-colors">
                  Apply Now
                </button>
              </div>
            </motion.div>
          ))}
        </div>
        
        <button className="md:hidden mt-8 w-full border border-gray-300 text-gray-700 py-3 rounded-full font-medium hover:bg-gray-50 transition-colors">
          Browse All Jobs
        </button>
      </div>
    </section>
  );
}
