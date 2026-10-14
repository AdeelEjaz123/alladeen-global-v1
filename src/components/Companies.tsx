import { motion } from 'framer-motion';
import { Building2, MapPin, ExternalLink } from 'lucide-react';

const companies = [
  { name: "TechCorp Solutions", industry: "IT Services", jobs: 12, location: "New York, USA" },
  { name: "Global Build Partners", industry: "Construction", jobs: 8, location: "Dubai, UAE" },
  { name: "Nexus Energy", industry: "Oil & Gas", jobs: 15, location: "Doha, Qatar" },
  { name: "FinServe Middle East", industry: "Finance", jobs: 5, location: "Riyadh, KSA" }
];

export default function Companies() {
  return (
    <section className="py-24 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Leading Companies Hiring Now
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {companies.map((company, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:border-primary/30 transition-all flex flex-col group cursor-pointer"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 group-hover:text-primary transition-colors">{company.name}</h3>
                  <p className="text-xs text-gray-500">{company.industry}</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-200">
                <div className="text-sm font-medium text-primary">
                  {company.jobs} Open Jobs
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <MapPin size={12} /> {company.location}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="text-center mt-12">
            <button className="text-gray-600 hover:text-primary font-medium flex items-center gap-2 mx-auto">
              View All Companies <ExternalLink size={16} />
            </button>
        </div>
      </div>
    </section>
  );
}
