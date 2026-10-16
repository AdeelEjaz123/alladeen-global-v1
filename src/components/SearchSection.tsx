import { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Search, MapPin, Briefcase, Users, GraduationCap, Wrench, Globe, ArrowRight } from 'lucide-react';

interface SearchSectionProps {
  onSearchChange?: (category: string, query: string, location: string) => void;
}

export default function SearchSection({ onSearchChange }: SearchSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'jobs' | 'talent' | 'training' | 'services' | 'mobility'>('jobs');
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"]
  });

  const dockScale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const dockY = useTransform(scrollYProgress, [0, 1], [25, 0]);

  const placeholders = {
    jobs: 'Search jobs by title, trade, or skill (e.g. Electrician, React, Welder)...',
    talent: 'Search verified talent (e.g. HVAC Technician, Site Engineer, Accountant)...',
    training: 'Search accredited courses & certifications (e.g. OSHA, Safety, PLC)...',
    services: 'Search verified business & contractor services...',
    mobility: 'Search international work permits & visa pathways (e.g. Gulf, Europe)...',
  };

  const categories = [
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'talent', label: 'Talent', icon: Users },
    { id: 'training', label: 'Training', icon: GraduationCap },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'mobility', label: 'Visa & Mobility', icon: Globe, badge: 'Planned' }
  ] as const;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(activeCategory, query, location);
    }
  };

  return (
    <section ref={containerRef} className="relative z-20 -mt-8 sm:-mt-10 mb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        style={{ scale: dockScale, y: dockY }}
        className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_16px_40px_rgba(23,33,27,0.10)] border border-[#DCE5DA] hover:border-[#108A00]/40 p-4 sm:p-6 lg:p-7 transition-all duration-300 relative overflow-hidden"
      >
        {/* Subtle Top Glow Sheen */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#108A00]/40 to-transparent" />

        {/* Category Tabs with 3D Pill Animation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-4 scrollbar-none border-b border-[#DCE5DA]/70 relative">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id as any)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap focus:outline-none ${
                  isActive ? 'text-[#108A00]' : 'text-[#526057] hover:text-[#17211B] hover:bg-[#F7F9F7]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeCategoryPill"
                    className="absolute inset-0 bg-[#EFF8EC] rounded-xl border border-[#108A00]/30 shadow-xs"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon size={16} />
                  <span>{cat.label}</span>
                  {'badge' in cat && (
                    <span className="text-[10px] bg-emerald-100 text-[#108A00] px-1.5 py-0.2 rounded font-medium">
                      {cat.badge}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Inputs Form */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Main Query Input */}
          <div className="md:col-span-7 relative">
            <label htmlFor="search-query" className="sr-only">Search Keyword</label>
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#526057]">
              <Search size={18} />
            </div>
            <input
              id="search-query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholders[activeCategory]}
              className="w-full pl-10 pr-4 py-3.5 bg-[#F7F9F7] hover:bg-white focus:bg-white border border-[#DCE5DA] focus:border-[#108A00] rounded-xl text-sm text-[#17211B] placeholder-[#526057]/70 transition-all focus:outline-none focus:ring-2 focus:ring-[#108A00]/20"
            />
          </div>

          {/* Location Input */}
          <div className="md:col-span-3 relative">
            <label htmlFor="search-location" className="sr-only">Location</label>
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#526057]">
              <MapPin size={18} />
            </div>
            <input
              id="search-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="All locations or Remote"
              className="w-full pl-10 pr-4 py-3.5 bg-[#F7F9F7] hover:bg-white focus:bg-white border border-[#DCE5DA] focus:border-[#108A00] rounded-xl text-sm text-[#17211B] placeholder-[#526057]/70 transition-all focus:outline-none focus:ring-2 focus:ring-[#108A00]/20"
            />
          </div>

          {/* Search Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full bg-[#108A00] hover:bg-[#0B6B00] text-white py-3.5 px-5 rounded-xl font-semibold text-sm transition-all transform hover:scale-[1.02] shadow-[0_4px_14px_rgba(16,138,0,0.25)] flex items-center justify-center gap-2 focus:outline-none"
            >
              <Search size={16} />
              <span>Search</span>
            </button>
          </div>
        </form>

        {/* Quick Discovery Category Links */}
        <div className="mt-4 pt-3.5 border-t border-[#DCE5DA]/50 flex flex-wrap items-center justify-between gap-3 text-xs text-[#526057]">
          <span className="font-medium text-[#17211B]">Jump to directory:</span>
          <div className="flex flex-wrap items-center gap-2">
            <a href="#jobs" className="px-2.5 py-1 bg-[#F7F9F7] hover:bg-[#EFF8EC] hover:text-[#108A00] rounded-md transition-colors font-medium">
              Featured Jobs
            </a>
            <a href="#talent" className="px-2.5 py-1 bg-[#F7F9F7] hover:bg-[#EFF8EC] hover:text-[#108A00] rounded-md transition-colors font-medium">
              Verified Talent
            </a>
            <a href="#training" className="px-2.5 py-1 bg-[#F7F9F7] hover:bg-[#EFF8EC] hover:text-[#108A00] rounded-md transition-colors font-medium">
              Accredited Training
            </a>
            <a href="#services" className="px-2.5 py-1 bg-[#F7F9F7] hover:bg-[#EFF8EC] hover:text-[#108A00] rounded-md transition-colors font-medium flex items-center gap-1">
              <span>Mobility Services</span>
              <ArrowRight size={12} />
            </a>
          </div>
        </div>

      </motion.div>
    </section>
  );
}
