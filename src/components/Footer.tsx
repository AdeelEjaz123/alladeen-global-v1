import { Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1e1e1e] text-gray-300 py-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-16">
          
          {/* Brand Col */}
          <div className="lg:col-span-2">
            <span className="text-2xl font-bold text-white tracking-tight mb-4 block">AllahDeen Global</span>
            <p className="text-gray-400 text-sm mb-6 max-w-sm">
              The premier professional marketplace connecting skilled workers, employers, and training institutes globally.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors"><span>FB</span></a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors"><span>TW</span></a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors"><span>LI</span></a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors"><span>IG</span></a>
            </div>
          </div>

          {/* Links Cols */}
          <div>
            <h4 className="text-white font-semibold mb-4">For Workers</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Find Jobs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Build Profile</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Training</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Career Resources</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">For Employers</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Post a Job</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Find Talent</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Manage Projects</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Employer Dashboard</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Trust & Safety</a></li>
            </ul>
          </div>

        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>&copy; {2024} AllahDeen Global. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <Globe size={16} />
            <span>English (US)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
