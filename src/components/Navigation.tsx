import { useState, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, Sparkles, ArrowLeft } from 'lucide-react';
import ProfileAvatarButton from './ProfileAvatarButton';

type NavigationProps = {
  user?: User | null;
  isSignedIn: boolean;
  isDashboard: boolean;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onToggleDashboard: () => void;
  onGoHome: () => void;
  onNavigate?: (path: string) => void;
};

export default function Navigation({
  user,
  isSignedIn,
  isDashboard,
  onOpenAuth,
  onToggleDashboard,
  onGoHome,
  onNavigate,
}: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        isDashboard
          ? 'border-b border-[#DCE5DA] bg-white shadow-[0_2px_12px_rgba(23,33,27,0.05)] py-3'
          : isScrolled
            ? 'bg-white shadow-[0_2px_12px_rgba(23,33,27,0.06)] border-b border-[#DCE5DA]/60 py-3'
            : 'bg-white/95 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onGoHome();
            }}
            className="flex items-center gap-2 group focus:outline-none"
          >
            <span className="text-xl font-bold text-[#17211B] tracking-tight group-hover:text-[#108A00] transition-colors sm:text-2xl">
              AllahDeen<span className="text-[#108A00]">Global</span>
            </span>
          </a>

          {/* Desktop Navigation */}
          {!isDashboard && (
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center space-x-7">
            <a
              href="/jobs"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/jobs');
                }
              }}
              className="text-[#526057] hover:text-[#108A00] transition-colors text-sm font-medium"
            >
              Find Work
            </a>
            <a
              href="/talent"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/talent');
                }
              }}
              className="text-[#526057] hover:text-[#108A00] transition-colors text-sm font-medium"
            >
              Find Talent
            </a>
            <a
              href="/training"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/training');
                }
              }}
              className="text-[#526057] hover:text-[#108A00] transition-colors text-sm font-medium"
            >
              Training
            </a>
            <a href="/lms" className="text-[#526057] hover:text-[#108A00] transition-colors text-sm font-medium">
              LMS
            </a>
            
            {/* Explore Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsExploreOpen(!isExploreOpen)}
                onBlur={() => setTimeout(() => setIsExploreOpen(false), 150)}
                className="flex items-center gap-1 text-[#526057] hover:text-[#108A00] transition-colors text-sm font-medium focus:outline-none"
                aria-expanded={isExploreOpen}
              >
                <span>Explore</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${isExploreOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isExploreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-[#DCE5DA] py-2 z-50"
                  >
                    <a
                      href="#services"
                      onClick={() => setIsExploreOpen(false)}
                      className="block px-4 py-2 text-sm text-[#17211B] hover:bg-[#EFF8EC] hover:text-[#108A00] transition-colors"
                    >
                      Services & Mobility
                    </a>
                    <a
                      href="#how-it-works"
                      onClick={() => setIsExploreOpen(false)}
                      className="block px-4 py-2 text-sm text-[#17211B] hover:bg-[#EFF8EC] hover:text-[#108A00] transition-colors"
                    >
                      How It Works
                    </a>
                    <a
                      href="#testimonials"
                      onClick={() => setIsExploreOpen(false)}
                      className="block px-4 py-2 text-sm text-[#17211B] hover:bg-[#EFF8EC] hover:text-[#108A00] transition-colors"
                    >
                      Case Studies & Stories
                    </a>
                    <a
                      href="#trust"
                      onClick={() => setIsExploreOpen(false)}
                      className="block px-4 py-2 text-sm text-[#17211B] hover:bg-[#EFF8EC] hover:text-[#108A00] transition-colors"
                    >
                      Trust & Verification
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a href="#how-it-works" className="text-[#526057] hover:text-[#108A00] transition-colors text-sm font-medium">
              How It Works
            </a>
          </nav>
          )}

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {isSignedIn ? (
              user && <ProfileAvatarButton user={user} onClick={onToggleDashboard} />
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="text-[#526057] hover:text-[#108A00] transition-colors text-sm font-medium px-2 py-1"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="text-[#108A00] hover:text-[#0B6B00] transition-colors text-sm font-medium px-2 py-1"
                >
                  Sign Up
                </button>
              </>
            )}
            {!isDashboard && <a
              href="#talent"
              className="bg-[#108A00] hover:bg-[#0B6B00] text-white px-5 py-2.5 rounded-full font-medium transition-all transform hover:scale-[1.02] shadow-[0_2px_8px_rgba(16,138,0,0.2)] text-sm inline-flex items-center gap-1.5 focus:outline-none"
            >
              <Sparkles size={14} />
              Post a Job
            </a>}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            {isSignedIn && user && (
              <ProfileAvatarButton user={user} onClick={onToggleDashboard} />
            )}
            {isDashboard ? (
              <button
                type="button"
                onClick={onToggleDashboard}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DA] px-3 py-2 text-xs font-semibold text-[#526057]"
              >
                <ArrowLeft size={14} /> Marketplace
              </button>
            ) : (
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="rounded-lg p-2 text-[#526057] hover:text-[#17211B] focus:outline-none"
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-[#DCE5DA] overflow-hidden"
          >
            <div className="px-5 pt-3 pb-6 space-y-2">
              {!isDashboard && <><a
                href="#jobs"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium text-[#17211B] hover:bg-[#EFF8EC] rounded-lg"
              >
                Find Work
              </a>
              <a
                href="#talent"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium text-[#17211B] hover:bg-[#EFF8EC] rounded-lg"
              >
                Find Talent
              </a>
              <a
                href="#training"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium text-[#17211B] hover:bg-[#EFF8EC] rounded-lg"
              >
                Training
              </a>
              <a
                href="#services"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium text-[#17211B] hover:bg-[#EFF8EC] rounded-lg"
              >
                Services & Mobility
              </a>
              <a
                href="#how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium text-[#17211B] hover:bg-[#EFF8EC] rounded-lg"
              >
                How It Works
              </a>
              <a
                href="#testimonials"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium text-[#17211B] hover:bg-[#EFF8EC] rounded-lg"
              >
                Stories & Reviews
              </a>
              </>}
              <div className="pt-4 border-t border-[#DCE5DA] flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    if (isSignedIn) onToggleDashboard();
                    else onOpenAuth('login');
                  }}
                  className="w-full text-center py-2 text-sm font-medium text-[#526057]"
                >
                  {isSignedIn ? (isDashboard ? 'Back to Home' : 'Job Seeker Dashboard') : 'Log In / Sign Up'}
                </button>
                {!isDashboard && <a
                  href="#talent"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full bg-[#108A00] hover:bg-[#0B6B00] text-white py-3 rounded-full font-medium text-center text-sm shadow-sm"
                >
                  Post a Job
                </a>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
