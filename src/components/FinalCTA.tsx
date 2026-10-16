import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import KineticText from './KineticText';

export default function FinalCTA() {
  return (
    <section className="py-24 bg-gradient-to-b from-white to-[#EFF8EC]/80 relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#DCE5DA] text-xs font-semibold text-[#108A00] mb-4 shadow-xs">
            <ShieldCheck size={14} />
            <span>Verified Marketplace Opportunity</span>
          </div>

          <div className="mb-5">
            <KineticText
              tag="h2"
              text="Your Next Career or Hiring Milestone Starts Here."
              highlightWord="Here."
              highlightClass="text-[#108A00]"
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#17211B] tracking-tight leading-tight justify-center"
            />
          </div>
          
          <p className="text-base sm:text-lg text-[#526057] mb-8 max-w-2xl mx-auto leading-relaxed">
            Connect with certified trade specialists, explore direct corporate contracts, or advance your career with accredited vocational skills.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3.5">
            <a
              href="#jobs"
              className="w-full sm:w-auto bg-[#108A00] hover:bg-[#0B6B00] text-white px-8 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-[0_4px_14px_rgba(16,138,0,0.25)] flex items-center justify-center gap-2 text-sm"
            >
              <span>Find Work</span>
              <ArrowRight size={16} />
            </a>
            <a
              href="#talent"
              className="w-full sm:w-auto bg-white border border-[#DCE5DA] hover:border-[#108A00] text-[#17211B] hover:text-[#108A00] px-8 py-3.5 rounded-full font-semibold transition-all transform hover:scale-[1.02] shadow-sm flex items-center justify-center gap-2 text-sm"
            >
              <span>Find Talent</span>
            </a>
          </div>

          <p className="text-xs text-[#526057] mt-5">
            Registration portal opening for verified candidates & enterprises in upcoming release.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
