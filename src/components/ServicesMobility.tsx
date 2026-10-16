import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Plane, FileText, CheckCircle2, ShieldAlert, ArrowRight, Globe2 } from 'lucide-react';
import KineticText from './KineticText';

export default function ServicesMobility() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"]
  });

  const sectionScale = useTransform(scrollYProgress, [0, 1], [0.97, 1]);
  const sectionOpacity = useTransform(scrollYProgress, [0, 0.8], [0.4, 1]);

  const businessServices = [
    {
      title: "Document Attestation & Verification Guidance",
      desc: "Guidance on degree, diploma, and technical certification attestation via HEC, IBCC, and foreign consulates."
    },
    {
      title: "Employer Compliance & Labor Contracts",
      desc: "Standardized cross-border employment contracts adhering to bilateral labor regulations and wage protection systems."
    },
    {
      title: "Pre-Departure Trade Assessment",
      desc: "Coordination with certified testing centers for practical skill verification prior to overseas deployment."
    }
  ];

  const mobilityPathways = [
    {
      corridor: "Gulf Cooperation Council (GCC)",
      focus: "Skilled Trades, MEP, Construction, Healthcare",
      status: "Active Bilateral Frameworks"
    },
    {
      corridor: "Europe & UK Work Visas",
      focus: "Engineers, Healthcare Workers, Specialized Tech",
      status: "Planned Expansion"
    },
    {
      corridor: "Southeast & Central Asia",
      focus: "Technical Experts, Project Supervisors",
      status: "Planned Expansion"
    }
  ];

  return (
    <section id="services" ref={containerRef} className="py-20 sm:py-28 bg-[#F7F9F7] border-b border-[#DCE5DA]/70 overflow-hidden">
      <motion.div
        style={{ scale: sectionScale, opacity: sectionOpacity }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        
        {/* Section Header with Kinetic Typography */}
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-2">
            Cross-Border Support
          </div>
          <div>
            <KineticText
              tag="h2"
              text="Services & Global Mobility Pathways"
              highlightWord="Pathways"
              highlightClass="text-[#108A00]"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight"
            />
          </div>
          <p className="text-sm sm:text-base text-[#526057] mt-3 leading-relaxed">
            Transparent support services designed to streamline candidate relocation, employer compliance, and verified overseas work permits.
          </p>
        </div>

        {/* 2-Column Light Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Column 1: Business & Contractor Services (6 cols) */}
          <div className="lg:col-span-6 bg-white rounded-2xl p-6 sm:p-8 border border-[#DCE5DA] shadow-[0_8px_30px_rgba(23,33,27,0.06)] hover:shadow-[0_16px_40px_rgba(23,33,27,0.10)] transition-all">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#DCE5DA]/70">
              <div className="w-10 h-10 rounded-xl bg-[#EFF8EC] text-[#108A00] flex items-center justify-center shrink-0 shadow-xs">
                <FileText size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#17211B]">Specialized Employer & Candidate Services</h3>
                <p className="text-xs text-[#526057]">Fixed-scope advisory & documentation assistance</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {businessServices.map((service, idx) => (
                <div key={idx} className="p-4 bg-[#F7F9F7] rounded-xl border border-[#DCE5DA]/60 hover:border-[#108A00]/30 transition-colors">
                  <div className="flex items-center gap-2 mb-1.5">
                    <CheckCircle2 size={16} className="text-[#108A00] shrink-0" />
                    <h4 className="text-sm font-bold text-[#17211B]">{service.title}</h4>
                  </div>
                  <p className="text-xs text-[#526057] leading-relaxed pl-6">
                    {service.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-[#526057]">
              <span>Direct service inquiries</span>
              <a href="#how-it-works" className="font-semibold text-[#108A00] hover:underline flex items-center gap-1">
                <span>View Guidelines</span>
                <ArrowRight size={13} />
              </a>
            </div>
          </div>

          {/* Column 2: International Mobility & Visa Corridors (6 cols) */}
          <div className="lg:col-span-6 bg-white rounded-2xl p-6 sm:p-8 border border-[#DCE5DA] shadow-[0_8px_30px_rgba(23,33,27,0.06)] hover:shadow-[0_16px_40px_rgba(23,33,27,0.10)] transition-all">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#DCE5DA]/70">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 shadow-xs">
                <Plane size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#17211B]">International Mobility Corridors</h3>
                <p className="text-xs text-[#526057]">Target overseas markets & employment pathways</p>
              </div>
            </div>

            {/* Destination Route SVG Illustration */}
            <div className="p-4 bg-[#F7F9F7] rounded-xl border border-[#DCE5DA]/60 mb-5 relative overflow-hidden">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-[#17211B] flex items-center gap-1.5">
                  <Globe2 size={14} className="text-[#108A00]" />
                  <span>Deployment Routes</span>
                </span>
                <span className="text-[10px] bg-white border border-[#DCE5DA] px-2 py-0.5 rounded text-[#526057] font-semibold">
                  Planned Scope
                </span>
              </div>

              {/* Animated Route Path */}
              <div className="py-2">
                <svg className="w-full h-16 text-[#108A00]" viewBox="0 0 360 60" fill="none">
                  <circle cx="30" cy="30" r="6" fill="#108A00" />
                  <text x="30" y="50" textAnchor="middle" fill="#17211B" fontSize="10" fontWeight="bold">Pakistan</text>
                  
                  <motion.path
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    d="M 36 30 C 100 10, 160 10, 200 30"
                    stroke="#108A00"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />
                  <circle cx="200" cy="30" r="5" fill="#108A00" />
                  <text x="200" y="50" textAnchor="middle" fill="#526057" fontSize="10" fontWeight="600">GCC / Middle East</text>

                  <motion.path
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, delay: 0.3, ease: "easeOut" }}
                    d="M 206 30 C 260 10, 300 10, 330 30"
                    stroke="#DCE5DA"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                  <circle cx="330" cy="30" r="4" fill="#526057" />
                  <text x="330" y="50" textAnchor="middle" fill="#526057" fontSize="10">Europe / UK</text>
                </svg>
              </div>
            </div>

            {/* Corridors list */}
            <div className="space-y-3 mb-5">
              {mobilityPathways.map((pathway, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-[#F7F9F7] rounded-xl text-xs border border-[#DCE5DA]/50">
                  <div>
                    <h5 className="font-bold text-[#17211B]">{pathway.corridor}</h5>
                    <p className="text-[11px] text-[#526057]">{pathway.focus}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    pathway.status.includes('Active')
                      ? 'bg-[#EFF8EC] text-[#108A00]'
                      : 'bg-gray-100 text-[#526057]'
                  }`}>
                    {pathway.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Regulatory Disclaimer */}
            <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
              <ShieldAlert size={14} className="shrink-0 mt-0.5 text-amber-700" />
              <span>
                <strong>Regulatory Notice:</strong> Visa approvals, residence permits, and work authorizations are determined solely by government immigration authorities and licensed overseas employment promoters (OEP).
              </span>
            </div>

          </div>

        </div>
      </motion.div>
    </section>
  );
}
