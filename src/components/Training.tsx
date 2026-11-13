import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Clock, ExternalLink, ArrowRight, X } from 'lucide-react';
import SpatialCard3D from './SpatialCard3D';
import KineticText from './KineticText';

interface Course {
  id: string;
  title: string;
  provider: string;
  category: string;
  duration: string;
  level: string;
  language: string;
  delivery: string;
  description: string;
  iconBg: string;
}

const sampleCourses: Course[] = [
  {
    id: 'course-1',
    title: "Industrial Electrical Safety & OSHA Compliance",
    provider: "National Technical Training Center",
    category: "Electrical & Safety",
    duration: "4 Weeks (40 Hours)",
    level: "All Skill Levels",
    language: "Urdu & English",
    delivery: "In-Person Practical + Online Theory",
    description: "Standard industrial safety protocols covering lockout-tagout (LOTO), arc flash hazard protection, and substation compliance aligned with GCC standards.",
    iconBg: "bg-blue-50 text-blue-600"
  },
  {
    id: 'course-2',
    title: "Commercial HVAC Diagnostics & Chiller Systems",
    provider: "Apex Engineering Institute",
    category: "Mechanical & MEP",
    duration: "8 Weeks (80 Hours)",
    level: "Intermediate to Advanced",
    language: "English / Bilingual",
    delivery: "Workshop Hands-on",
    description: "Comprehensive chiller cycle troubleshooting, variable refrigerant flow (VRF) installation, and preventive maintenance for commercial facilities.",
    iconBg: "bg-emerald-50 text-[#108A00]"
  },
  {
    id: 'course-3',
    title: "Certified 6G High-Pressure Pipe Welding",
    provider: "Vocational Skills Council",
    category: "Metal & Fabrication",
    duration: "6 Weeks (60 Hours)",
    level: "Intermediate",
    language: "Urdu & English",
    delivery: "Accredited Lab Practical",
    description: "Intensive 6G TIG and SMAW pipe welding training adhering to ASME Section IX standards, preparing certified craftsmen for oil & gas contracts.",
    iconBg: "bg-amber-50 text-amber-600"
  }
];

export default function Training() {
  const [activeCourseModal, setActiveCourseModal] = useState<Course | null>(null);

  return (
    <section id="training" className="py-20 sm:py-28 bg-white border-b border-[#DCE5DA]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Kinetic Typography */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFF8EC] text-[#108A00] text-xs font-semibold uppercase tracking-wider mb-2">
              Vocational & Professional Up-skilling
            </div>
            <div>
              <KineticText
                tag="h2"
                text="Accredited Training & Certifications"
                highlightWord="Certifications"
                highlightClass="text-[#108A00]"
                className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#17211B] tracking-tight"
              />
            </div>
            <p className="text-sm sm:text-base text-[#526057] mt-2">
              Acquire certified trade qualifications recognized by domestic companies and overseas recruiters. <span className="text-xs bg-[#F7F9F7] border border-[#DCE5DA] px-2 py-0.5 rounded text-[#526057] font-medium">Sample course offerings</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/lms"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#EFF8EC] text-[#108A00] hover:bg-[#108A00] hover:text-white border border-[#A6E897] transition-all"
            >
              <BookOpen size={14} />
              <span>Learner LMS</span>
            </a>
            <a
              href="#services"
              className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-[#108A00] hover:text-[#0B6B00] transition-colors group"
            >
              <span>Explore Mobility Programs</span>
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>

        {/* Stable 3-Card Desktop Grid with 3D Tilt */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sampleCourses.map((course) => (
            <SpatialCard3D key={course.id} maxTilt={7} depth={14}>
              <article
                className="bg-white rounded-2xl p-6 border border-[#DCE5DA] hover:border-[#108A00]/40 shadow-[0_4px_16px_rgba(23,33,27,0.04)] hover:shadow-[0_16px_36px_rgba(23,33,27,0.10)] transition-all flex flex-col justify-between h-full group"
              >
                <div>
                  {/* Category & Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-[#108A00] bg-[#EFF8EC] px-2.5 py-1 rounded-md">
                      {course.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                      Sample Preview
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-[#17211B] group-hover:text-[#108A00] transition-colors leading-snug mb-2">
                    {course.title}
                  </h3>

                  {/* Institute */}
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#526057] mb-4">
                    <BookOpen size={14} className="text-[#108A00]" />
                    <span>{course.provider}</span>
                  </div>

                  {/* Metadata Box */}
                  <div className="bg-[#F7F9F7] p-3 rounded-xl border border-[#DCE5DA]/60 space-y-1.5 text-xs text-[#526057] mb-5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-[#17211B] font-medium">
                        <Clock size={12} className="text-[#108A00]" /> {course.duration}
                      </span>
                      <span className="text-[11px] bg-white border border-[#DCE5DA] px-2 py-0.5 rounded font-medium">
                        {course.level}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#DCE5DA]/40">
                      <span>Lang: <strong>{course.language}</strong></span>
                      <span>{course.delivery}</span>
                    </div>
                  </div>

                  {/* Description snippet */}
                  <p className="text-xs text-[#526057] line-clamp-2 leading-relaxed mb-4">
                    {course.description}
                  </p>
                </div>

                {/* Action Button */}
                <div className="pt-4 border-t border-[#DCE5DA]/60 mt-auto flex items-center justify-between">
                  <span className="text-[11px] text-[#526057]">External partner referral</span>
                  <button
                    type="button"
                    onClick={() => setActiveCourseModal(course)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#108A00] hover:text-[#0B6B00] py-1.5 px-3 rounded-lg hover:bg-[#EFF8EC] transition-colors"
                  >
                    <span>Course Details</span>
                    <ExternalLink size={13} />
                  </button>
                </div>
              </article>
            </SpatialCard3D>
          ))}
        </div>

        {/* Disclaimer Notice */}
        <div className="mt-8 p-4 bg-[#F7F9F7] rounded-xl border border-[#DCE5DA] text-xs text-[#526057] text-center max-w-2xl mx-auto">
          <strong>Development Notice:</strong> These showcase curricula are development samples for platform testing only. They are not verified, accredited, or approved AllahDeen Global offerings unless verified client-provided content is published.
        </div>

      </div>

      {/* Modal Dialog */}
      <AnimatePresence>
        {activeCourseModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#DCE5DA] relative"
            >
              <button
                type="button"
                onClick={() => setActiveCourseModal(null)}
                aria-label="Close modal"
                className="absolute top-5 right-5 p-1.5 text-[#526057] hover:text-[#17211B] rounded-lg hover:bg-[#F7F9F7]"
              >
                <X size={20} />
              </button>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold mb-3">
                Illustrative Demonstration Curriculum (Unverified Sample)
              </div>

              <h3 className="text-xl font-bold text-[#17211B] leading-snug">{activeCourseModal.title}</h3>
              <p className="text-sm font-medium text-[#526057] mt-1">{activeCourseModal.provider}</p>

              <div className="bg-[#F7F9F7] rounded-xl p-4 my-4 border border-[#DCE5DA] space-y-2 text-xs text-[#17211B]">
                <p><strong>Duration & Hours:</strong> {activeCourseModal.duration}</p>
                <p><strong>Language of Instruction:</strong> {activeCourseModal.language}</p>
                <p><strong>Delivery Format:</strong> {activeCourseModal.delivery}</p>
                <p><strong>Target Level:</strong> {activeCourseModal.level}</p>
              </div>

              <p className="text-xs sm:text-sm text-[#526057] leading-relaxed mb-6">
                {activeCourseModal.description}
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveCourseModal(null)}
                  className="flex-1 bg-[#108A00] text-white py-2.5 rounded-full text-sm font-semibold hover:bg-[#0B6B00] transition-colors"
                >
                  Close Preview
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
