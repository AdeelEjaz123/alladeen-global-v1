import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-sm py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex-shrink-0 flex items-center">
            <span className="text-2xl font-bold text-gray-900 tracking-tight">AllahDeen Global</span>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            <a href="#" className="text-gray-600 hover:text-primary transition-colors text-sm font-medium">Find Work</a>
            <a href="#" className="text-gray-600 hover:text-primary transition-colors text-sm font-medium">Find Talent</a>
            <a href="#" className="text-gray-600 hover:text-primary transition-colors text-sm font-medium">Training</a>
            <a href="#" className="text-gray-600 hover:text-primary transition-colors text-sm font-medium">Services</a>
            <a href="#" className="text-gray-600 hover:text-primary transition-colors text-sm font-medium">How It Works</a>
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <a href="#" className="text-gray-600 hover:text-primary transition-colors text-sm font-medium">Log In</a>
            <a href="#" className="text-gray-600 hover:text-primary transition-colors text-sm font-medium">Sign Up</a>
            <button className="bg-primary hover:bg-primary-hover text-white px-5 py-2 rounded-full font-medium transition-all transform hover:scale-[1.03] shadow-sm text-sm">
              Post a Job
            </button>
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 hover:text-gray-900 focus:outline-none"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden bg-white shadow-lg absolute top-full left-0 right-0 border-t border-gray-100">
          <div className="px-4 pt-2 pb-4 space-y-1">
            <a href="#" className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary rounded-md">Find Work</a>
            <a href="#" className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary rounded-md">Find Talent</a>
            <a href="#" className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary rounded-md">Training</a>
            <a href="#" className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary rounded-md">Log In</a>
            <button className="mt-4 w-full bg-primary hover:bg-primary-hover text-white px-5 py-2 rounded-full font-medium transition-all text-base">
              Post a Job
            </button>
          </div>
        </div>
      )}
    </motion.header>
  );
}
