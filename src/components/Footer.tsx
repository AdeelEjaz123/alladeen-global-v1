import { Globe, ShieldCheck } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {

  return (
    <footer className="bg-[#17251B] text-gray-300 py-14 border-t border-[#233527]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 mb-12">
          
          {/* Brand Col (4 cols) */}
          <div className="lg:col-span-4">
            <span className="text-2xl font-bold text-white tracking-tight mb-3 block">
              AllahDeen<span className="text-[#108A00]">Global</span>
            </span>
            <p className="text-gray-400 text-xs sm:text-sm mb-5 leading-relaxed max-w-sm">
              Connecting verified skilled workers, direct employers, and accredited training institutes across Pakistan and international corridors.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#233527] text-[#108A00] text-xs font-semibold">
              <ShieldCheck size={14} />
              <span>Standard Verification Compliant</span>
            </div>
          </div>

          {/* Directory Links (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-white text-sm font-semibold mb-3.5 tracking-wide uppercase">
              Marketplace Navigation
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <a href="#jobs" className="text-gray-400 hover:text-white transition-colors">
                  Featured Opportunities
                </a>
              </li>
              <li>
                <a href="#talent" className="text-gray-400 hover:text-white transition-colors">
                  Verified Talent Directory
                </a>
              </li>
              <li>
                <a href="#training" className="text-gray-400 hover:text-white transition-colors">
                  Accredited Training Modules
                </a>
              </li>
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">
                  Mobility & Attestation Services
                </a>
              </li>
            </ul>
          </div>

          {/* Journeys (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-white text-sm font-semibold mb-3.5 tracking-wide uppercase">
              Platform & Process
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors">
                  How It Works (Talent & Employers)
                </a>
              </li>
              <li>
                <a href="#testimonials" className="text-gray-400 hover:text-white transition-colors">
                  Case Studies & Video Stories
                </a>
              </li>
              <li>
                <a href="#trust" className="text-gray-400 hover:text-white transition-colors">
                  Trust & Verification Standards
                </a>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  Employer Recruitment Portal (Upcoming)
                </span>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  Worker Skill Vault (Upcoming)
                </span>
              </li>
            </ul>
          </div>

          {/* Legal / Policy (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="text-white text-sm font-semibold mb-3.5 tracking-wide uppercase">
              Policy & Safety
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <a href="#trust" className="text-gray-400 hover:text-white transition-colors">
                  Verification Disclosure
                </a>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  Terms of Service (Draft)
                </span>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  Privacy Policy (Draft)
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright and language */}
        <div className="border-t border-[#233527] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-400">
          <p>&copy; {CURRENT_YEAR} AllahDeen Global. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <Globe size={14} className="text-[#108A00]" />
            <span>English (US) • Urdu / RTL Support Prepared</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
