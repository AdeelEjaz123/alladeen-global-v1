import { ShieldCheck, UserCheck, Building2, Lock, HelpCircle } from 'lucide-react';
import SpatialCard3D from './SpatialCard3D';
import KineticText from './KineticText';

export default function TrustVerification() {
  const pillars = [
    {
      icon: <UserCheck size={22} className="text-[#108A00]" />,
      title: "Worker Identity Checks",
      badge: "Identity Checked",
      desc: "Verification of national identity documents (CNIC / Passport) ensuring that every candidate profile corresponds to an authenticated individual."
    },
    {
      icon: <ShieldCheck size={22} className="text-[#108A00]" />,
      title: "Skill & Trade Validation",
      badge: "Trade / Skill Vetted",
      desc: "Validation of technical diplomas, vocational certificates, and recognized trade credentials from affiliated institutions before skill badges are awarded."
    },
    {
      icon: <Building2 size={22} className="text-[#108A00]" />,
      title: "Direct Employer Vetting",
      badge: "Employer Verified",
      desc: "Review of corporate registration, business licenses, and tax numbers (NTN) to protect job seekers from fictitious job listings or unverified agents."
    },
    {
      icon: <Lock size={22} className="text-[#108A00]" />,
      title: "Data Privacy & Information Protection",
      badge: "Protected Profile",
      desc: "Personal identification numbers and sensitive contact details remain hidden until candidates mutually accept an interview or job offer."
    }
  ];

  return (
    <section id="trust" className="py-20 sm:py-28 bg-white border-b border-[#DCE5DA]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-2">
            Safety & Verification Standards
          </div>
          <div>
            <KineticText
              tag="h2"
              text="Trust & Credibility Explained"
              highlightWord="Credibility"
              highlightClass="text-[#108A00]"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight justify-center"
            />
          </div>
          <p className="text-sm sm:text-base text-[#526057] mt-3">
            We hold both candidates and employers to clear verification criteria, ensuring genuine job opportunities and authentic talent.
          </p>
        </div>

        {/* 4 Pillars Grid with 3D Tilt */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {pillars.map((pillar, idx) => (
            <SpatialCard3D key={idx} maxTilt={7} depth={12}>
              <div
                className="bg-[#F7F9F7] rounded-2xl p-6 border border-[#DCE5DA] hover:border-[#108A00]/40 shadow-xs hover:shadow-[0_12px_28px_rgba(23,33,27,0.08)] transition-all flex flex-col justify-between h-full"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-white border border-[#DCE5DA] flex items-center justify-center mb-4 shadow-xs">
                    {pillar.icon}
                  </div>
                  
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded mb-2">
                    <span>Badge: {pillar.badge}</span>
                  </div>

                  <h3 className="text-base font-bold text-[#17211B] mb-2 leading-snug">
                    {pillar.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#526057] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#DCE5DA]/60 mt-4 text-[11px] text-[#526057] flex items-center gap-1">
                  <HelpCircle size={13} className="text-[#108A00] shrink-0" />
                  <span>Standard verification policy</span>
                </div>
              </div>
            </SpatialCard3D>
          ))}
        </div>

        {/* Realistic Trust Disclosure */}
        <div className="p-5 bg-[#EFF8EC]/60 rounded-2xl border border-[#DCE5DA] max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#526057]">
          <div>
            <h4 className="font-bold text-sm text-[#17211B] mb-0.5">Verification & Compliance Disclosure</h4>
            <p>Verification indicates documentation was reviewed against standard checklists; it does not constitute an unconditional guarantee of job performance or legal outcomes.</p>
          </div>
          <a
            href="#how-it-works"
            className="whitespace-nowrap px-4 py-2 bg-white border border-[#DCE5DA] hover:border-[#108A00] text-[#17211B] hover:text-[#108A00] font-semibold rounded-xl transition-colors shadow-xs"
          >
            Review Policy
          </a>
        </div>

      </div>
    </section>
  );
}
