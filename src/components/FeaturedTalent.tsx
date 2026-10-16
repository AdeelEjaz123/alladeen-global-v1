import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ShieldCheck, CheckCircle2, ArrowRight, X } from 'lucide-react';
import SpatialCard3D from './SpatialCard3D';

interface Talent {
  id: string;
  name: string;
  initials: string;
  role: string;
  experience: string;
  availability: string;
  location: string;
  verificationBadge: string;
  skills: string[];
  rate: string;
  bio: string;
}

const sampleTalent: Talent[] = [
  {
    id: 'talent-1',
    name: "Tariq Ahmed",
    initials: "TA",
    role: "Industrial Automation & Electrician",
    experience: "7 Years Experience",
    availability: "Available Immediately",
    location: "Lahore, PK (Gulf Ready)",
    verificationBadge: "Trade License & CNIC Verified",
    skills: ["PLC Programming", "SCADA", "Industrial Wiring", "Safety Level 2"],
    rate: "PKR 140,000 / mo or AED 6,000",
    bio: "Certified industrial electrician specializing in automation lines, motor control centers, and high-voltage factory installations."
  },
  {
    id: 'talent-2',
    name: "Engr. Maria Siddiqui",
    initials: "MS",
    role: "Civil & Structural QA Engineer",
    experience: "5 Years Experience",
    availability: "Available in 2 Weeks",
    location: "Islamabad, Pakistan",
    verificationBadge: "PEC Licensed Engineer",
    skills: ["Civil QA/QC", "AutoCAD", "Site Inspection", "ISO 9001"],
    rate: "PKR 180,000 / month",
    bio: "Pakistan Engineering Council registered engineer experienced in multi-story concrete structures, material testing, and compliance documentation."
  },
  {
    id: 'talent-3',
    name: "Kamran Rasheed",
    initials: "KR",
    role: "Master Commercial HVAC Technician",
    experience: "9 Years Experience",
    availability: "Available for Project",
    location: "Rawalpindi (GCC Returnee)",
    verificationBadge: "Trade Diploma & Skill Vetted",
    skills: ["Chiller Plants", "Duct Fabrication", "VRF Systems", "Troubleshooting"],
    rate: "PKR 125,000 / month",
    bio: "9 years of hands-on experience in centralized air conditioning, chiller plants, and VRF systems across Pakistan and Saudi Arabia."
  },
  {
    id: 'talent-4',
    name: "Zoya Malik",
    initials: "ZM",
    role: "Full-Stack & Cloud Architect",
    experience: "6 Years Experience",
    availability: "Available for Remote / Full-time",
    location: "Karachi, Pakistan",
    verificationBadge: "Degree & Identity Verified",
    skills: ["React", "TypeScript", "AWS Cloud", "PostgreSQL"],
    rate: "PKR 300,000 / month",
    bio: "Senior engineer architecting scalable web applications, microservices, and modern database solutions with cloud automation."
  }
];

export default function FeaturedTalent() {
  const [activeTalentModal, setActiveTalentModal] = useState<Talent | null>(null);

  return (
    <section id="talent" className="py-16 sm:py-20 bg-[#F7F9F7] relative border-y border-[#DCE5DA]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-2">
              Verified Professionals & Craftsmen
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight">
              Featured Verified Talent
            </h2>
            <p className="text-sm sm:text-base text-[#526057] mt-1.5">
              Pre-vetted workers and engineers ready for domestic and international deployment. <span className="text-xs bg-white border border-[#DCE5DA] px-2 py-0.5 rounded text-[#526057] font-medium">Sample talent profiles</span>
            </p>
          </div>

          <a
            href="#jobs"
            className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-[#108A00] hover:text-[#0B6B00] transition-colors group"
          >
            <span>Explore Skill Categories</span>
            <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Talent Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sampleTalent.map((person) => (
            <SpatialCard3D key={person.id} maxTilt={8} depth={15}>
              <div
                className="bg-white rounded-2xl p-5 border border-[#DCE5DA] hover:border-[#108A00]/40 shadow-[0_4px_16px_rgba(23,33,27,0.04)] hover:shadow-[0_12px_32px_rgba(23,33,27,0.10)] transition-all flex flex-col justify-between h-full group"
              >
                <div>
                  {/* Profile Header */}
                  <div className="flex items-center gap-3.5 mb-3.5">
                    <div className="w-13 h-13 rounded-full bg-gradient-to-tr from-[#108A00]/15 to-[#EFF8EC] border-2 border-white shadow-xs flex items-center justify-center font-bold text-[#108A00] text-base shrink-0">
                      {person.initials}
                    </div>
                    <div>
                      <h3 className="font-bold text-[#17211B] text-base group-hover:text-[#108A00] transition-colors leading-tight">
                        {person.name}
                      </h3>
                      <p className="text-xs text-[#526057] mt-0.5 leading-snug font-medium line-clamp-1">
                        {person.role}
                      </p>
                    </div>
                  </div>

                  {/* Verification badge */}
                  <div className="inline-flex items-center gap-1.5 bg-[#EFF8EC] text-[#108A00] text-[11px] font-semibold px-2.5 py-1 rounded-md mb-3 w-full">
                    <ShieldCheck size={13} className="shrink-0" />
                    <span className="truncate">{person.verificationBadge}</span>
                  </div>

                  {/* Experience & Availability */}
                  <div className="space-y-1.5 text-xs text-[#526057] mb-3.5 bg-[#F7F9F7] p-2.5 rounded-xl border border-[#DCE5DA]/50">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#17211B]">{person.experience}</span>
                      <span className="text-[11px] font-semibold text-[#108A00] flex items-center gap-1">
                        <CheckCircle2 size={11} /> {person.availability}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[#526057] pt-1 border-t border-[#DCE5DA]/40">
                      <MapPin size={12} className="text-[#108A00]" />
                      <span className="truncate">{person.location}</span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {person.skills.map(skill => (
                      <span key={skill} className="bg-white border border-[#DCE5DA] text-[#17211B] text-[11px] font-medium px-2 py-0.5 rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <div className="pt-3 border-t border-[#DCE5DA]/60 mt-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTalentModal(person)}
                    className="w-full bg-white hover:bg-[#EFF8EC] border border-[#DCE5DA] hover:border-[#108A00] text-[#17211B] hover:text-[#108A00] py-2 rounded-xl text-xs font-semibold transition-all text-center focus:outline-none"
                  >
                    View Profile Preview
                  </button>
                </div>
              </div>
            </SpatialCard3D>
          ))}
        </div>

      </div>

      {/* Modal for Sample Talent Profile */}
      <AnimatePresence>
        {activeTalentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#DCE5DA] relative"
            >
              <button
                type="button"
                onClick={() => setActiveTalentModal(null)}
                aria-label="Close modal"
                className="absolute top-5 right-5 p-1.5 text-[#526057] hover:text-[#17211B] rounded-lg hover:bg-[#F7F9F7]"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-[#EFF8EC] border-2 border-[#108A00] text-[#108A00] flex items-center justify-center text-lg font-bold">
                  {activeTalentModal.initials}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#17211B]">{activeTalentModal.name}</h3>
                  <p className="text-xs font-medium text-[#526057]">{activeTalentModal.role}</p>
                  <p className="text-xs text-[#108A00] font-semibold mt-0.5">{activeTalentModal.verificationBadge}</p>
                </div>
              </div>

              <div className="bg-[#F7F9F7] rounded-xl p-3.5 mb-4 border border-[#DCE5DA] space-y-1.5 text-xs text-[#17211B]">
                <p><strong>Experience:</strong> {activeTalentModal.experience}</p>
                <p><strong>Expected Rate:</strong> {activeTalentModal.rate}</p>
                <p><strong>Availability:</strong> {activeTalentModal.availability}</p>
                <p><strong>Location:</strong> {activeTalentModal.location}</p>
              </div>

              <p className="text-xs sm:text-sm text-[#526057] leading-relaxed mb-4">
                {activeTalentModal.bio}
              </p>

              <div className="text-xs text-[#526057] bg-[#EFF8EC]/60 p-3 rounded-xl border border-[#DCE5DA] mb-6">
                <strong>Hiring Notice:</strong> Direct hiring, interview scheduling, and document checks will be managed via the employer portal upon portal launch.
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTalentModal(null)}
                  className="flex-1 bg-[#108A00] text-white py-2.5 rounded-full text-sm font-semibold hover:bg-[#0B6B00] transition-colors"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
