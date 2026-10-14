import { useState } from 'react';
import { Search, MapPin, Briefcase, Users, GraduationCap, Wrench, Globe, ArrowRight } from 'lucide-react';

interface SearchSectionProps {
  onSearchChange?: (category: string, query: string, location: string) => void;
}

export default function SearchSection({ onSearchChange }: SearchSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'jobs' | 'talent' | 'training' | 'services' | 'mobility'>('jobs');
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');

  const placeholders = {
    jobs: 'Search jobs by title, trade, or skill (e.g. Electrician, React, Welder)...',
    talent: 'Search verified talent (e.g. HVAC Technician, Site Engineer, Accountant)...',
    training: 'Search accredited courses & certifications (e.g. OSHA, Safety, PLC)...',
    services: 'Search verified business & contractor services...',
    mobility: 'Search international work permits & visa pathways (e.g. Gulf, Europe)...',
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(activeCategory, query, location);
    }
  };

  return (
    <section className="relative z-20 -mt-6 sm:-mt-8 mb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-2xl shadow-[0_12px_36px_rgba(23,33,27,0.08)] border border-[#DCE5DA] p-4 sm:p-6 lg:p-7">
        
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 scrollbar-none border-b border-[#DCE5DA]/70">
          <button
            type="button"
            onClick={() => setActiveCategory('jobs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap focus:outline-none ${
              activeCategory === 'jobs'
                ? 'bg-[#EFF8EC] text-[#108A00] border border-[#108A00]/30 shadow-xs'
                : 'text-[#526057] hover:text-[#17211B] hover:bg-[#F7F9F7]'
            }`}
          >
            <Briefcase size={16} />
            <span>Jobs</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('talent')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap focus:outline-none ${
              activeCategory === 'talent'
                ? 'bg-[#EFF8EC] text-[#108A00] border border-[#108A00]/30 shadow-xs'
                : 'text-[#526057] hover:text-[#17211B] hover:bg-[#F7F9F7]'
            }`}
          >
            <Users size={16} />
            <span>Talent</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('training')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap focus:outline-none ${
              activeCategory === 'training'
                ? 'bg-[#EFF8EC] text-[#108A00] border border-[#108A00]/30 shadow-xs'
                : 'text-[#526057] hover:text-[#17211B] hover:bg-[#F7F9F7]'
            }`}
          >
            <GraduationCap size={16} />
            <span>Training</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('services')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap focus:outline-none ${
              activeCategory === 'services'
                ? 'bg-[#EFF8EC] text-[#108A00] border border-[#108A00]/30 shadow-xs'
                : 'text-[#526057] hover:text-[#17211B] hover:bg-[#F7F9F7]'
            }`}
          >
            <Wrench size={16} />
            <span>Services</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('mobility')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap focus:outline-none ${
              activeCategory === 'mobility'
                ? 'bg-[#EFF8EC] text-[#108A00] border border-[#108A00]/30 shadow-xs'
                : 'text-[#526057] hover:text-[#17211B] hover:bg-[#F7F9F7]'
            }`}
          >
            <Globe size={16} />
            <span>Visa & Mobility</span>
            <span className="text-[10px] bg-emerald-100 text-[#108A00] px-1.5 py-0.2 rounded font-medium ml-1">Planned</span>
          </button>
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
              className="w-full pl-10 pr-4 py-3 bg-[#F7F9F7] hover:bg-white focus:bg-white border border-[#DCE5DA] focus:border-[#108A00] rounded-xl text-sm text-[#17211B] placeholder-[#526057]/70 transition-all focus:outline-none focus:ring-1 focus:ring-[#108A00]"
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
              className="w-full pl-10 pr-4 py-3 bg-[#F7F9F7] hover:bg-white focus:bg-white border border-[#DCE5DA] focus:border-[#108A00] rounded-xl text-sm text-[#17211B] placeholder-[#526057]/70 transition-all focus:outline-none focus:ring-1 focus:ring-[#108A00]"
            />
          </div>

          {/* Search Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full bg-[#108A00] hover:bg-[#0B6B00] text-white py-3 px-5 rounded-xl font-semibold text-sm transition-all transform hover:scale-[1.01] shadow-sm flex items-center justify-center gap-2 focus:outline-none"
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

      </div>
    </section>
  );
}
