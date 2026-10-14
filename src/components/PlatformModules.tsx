import { motion } from 'framer-motion';
import { 
  Briefcase, 
  GraduationCap, 
  FolderKanban, 
  MessageSquare, 
  Bell, 
  BarChart3, 
  Settings,
  Users
} from 'lucide-react';

export default function PlatformModules() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Everything You Need in <span className="text-primary">One Platform.</span>
          </motion.h2>
          <motion.p 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ delay: 0.1 }}
             className="text-gray-600 max-w-2xl mx-auto"
          >
            A fully integrated ecosystem of tools designed to support your professional journey or business operations from start to finish.
          </motion.p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4 auto-rows-[180px]">
          
          {/* Large Central Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
            className="col-span-1 md:col-span-4 lg:col-span-3 row-span-2 bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl p-8 border border-primary/20 flex flex-col relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20 transition-transform group-hover:scale-110"></div>
            <div className="bg-white w-14 h-14 rounded-2xl flex items-center justify-center text-primary shadow-sm mb-6 z-10">
              <Briefcase size={28} />
            </div>
            <div className="z-10 mt-auto">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Job Marketplace</h3>
              <p className="text-gray-600">The core engine. Post opportunities, browse global talent, apply for roles, and find the perfect match with advanced AI-driven filtering.</p>
            </div>
          </motion.div>

          {/* Medium Card 1 */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.5, delay: 0.1 }}
             whileHover={{ y: -5 }}
            className="col-span-1 md:col-span-2 lg:col-span-3 row-span-1 bg-gray-50 rounded-3xl p-6 border border-gray-100 flex items-center gap-6 cursor-pointer hover:border-primary/30 transition-colors"
          >
            <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center text-blue-500 shadow-sm shrink-0">
              <GraduationCap size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Training & Learning</h3>
              <p className="text-sm text-gray-500">Access certified courses to upskill and improve hireability.</p>
            </div>
          </motion.div>

          {/* Medium Card 2 */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.5, delay: 0.2 }}
             whileHover={{ y: -5 }}
            className="col-span-1 md:col-span-2 lg:col-span-2 row-span-1 bg-gray-50 rounded-3xl p-6 border border-gray-100 flex flex-col justify-between cursor-pointer hover:border-primary/30 transition-colors"
          >
            <div className="flex justify-between items-start mb-4">
               <div className="bg-white w-10 h-10 rounded-xl flex items-center justify-center text-purple-500 shadow-sm">
                <FolderKanban size={20} />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 mb-1">Project Management</h3>
              <p className="text-xs text-gray-500 line-clamp-2">Track milestones, deliverables, and payments seamlessly.</p>
            </div>
          </motion.div>

          {/* Small Card 1 */}
          <motion.div
             initial={{ opacity: 0, scale: 0.9 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             transition={{ duration: 0.4, delay: 0.3 }}
             whileHover={{ y: -5 }}
            className="col-span-1 md:col-span-1 lg:col-span-1 row-span-1 bg-gray-900 text-white rounded-3xl p-6 border border-gray-800 flex flex-col justify-center items-center text-center cursor-pointer hover:bg-gray-800 transition-colors"
          >
            <MessageSquare size={24} className="mb-3 text-gray-300" />
            <h3 className="text-sm font-bold">Secure Messaging</h3>
          </motion.div>

          {/* Small Card 2 */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.4, delay: 0.4 }}
             whileHover={{ y: -5 }}
            className="col-span-1 md:col-span-1 lg:col-span-2 row-span-1 bg-gray-50 rounded-3xl p-6 border border-gray-100 flex items-center gap-4 cursor-pointer hover:border-primary/30 transition-colors"
          >
            <div className="bg-white w-10 h-10 rounded-xl flex items-center justify-center text-yellow-500 shadow-sm shrink-0">
              <Users size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Worker & Employer Profiles</h3>
            </div>
          </motion.div>

          {/* Small Card 3 */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.4, delay: 0.5 }}
             whileHover={{ y: -5 }}
            className="col-span-1 md:col-span-1 lg:col-span-1 row-span-1 bg-gray-50 rounded-3xl p-5 border border-gray-100 flex flex-col justify-center items-center text-center cursor-pointer hover:border-primary/30 transition-colors"
          >
            <BarChart3 size={24} className="mb-2 text-green-500" />
            <h3 className="text-xs font-bold text-gray-900">Reports</h3>
          </motion.div>

          {/* Small Card 4 */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.4, delay: 0.6 }}
             whileHover={{ y: -5 }}
            className="col-span-1 md:col-span-1 lg:col-span-1 row-span-1 bg-gray-50 rounded-3xl p-5 border border-gray-100 flex flex-col justify-center items-center text-center cursor-pointer hover:border-primary/30 transition-colors"
          >
            <Bell size={24} className="mb-2 text-orange-500" />
            <h3 className="text-xs font-bold text-gray-900">Alerts</h3>
          </motion.div>

           {/* Small Card 5 */}
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.4, delay: 0.7 }}
             whileHover={{ y: -5 }}
            className="col-span-1 md:col-span-2 lg:col-span-2 row-span-1 bg-gray-50 rounded-3xl p-5 border border-gray-100 flex items-center gap-4 cursor-pointer hover:border-primary/30 transition-colors"
          >
            <div className="bg-white w-10 h-10 rounded-xl flex items-center justify-center text-gray-500 shadow-sm shrink-0">
              <Settings size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Admin Management</h3>
              <p className="text-xs text-gray-500">Platform control</p>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
