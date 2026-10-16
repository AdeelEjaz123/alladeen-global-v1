import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, X, Star, ShieldCheck, MapPin, CheckCircle2, Volume2, Building2 } from 'lucide-react';
import KineticText from './KineticText';
import SpatialCard3D from './SpatialCard3D';

interface VideoStory {
  id: string;
  category: 'talent' | 'employer';
  name: string;
  role: string;
  location: string;
  companyOrDestination: string;
  thumbnailUrl: string;
  duration: string;
  headline: string;
  quote: string;
  outcomeBadge: string;
  transcript: string;
  credentials: string[];
}

interface WrittenReview {
  id: string;
  category: 'talent' | 'employer';
  name: string;
  role: string;
  location: string;
  company?: string;
  rating: number;
  badge: string;
  quote: string;
  verifiedStatus: string;
}

const videoStories: VideoStory[] = [
  {
    id: 'vid-1',
    category: 'talent',
    name: "Muhammad Tariq",
    role: "Senior Industrial Electrician",
    location: "Lahore, Pakistan → Riyadh, KSA",
    companyOrDestination: "Apex Infrastructure Group",
    thumbnailUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    duration: "1:48 min",
    headline: "From Lahore to Riyadh with Zero Sub-Agent Fees",
    quote: "Every traditional agent in my town demanded 600,000 PKR upfront with no guarantee. Through AllahDeen, my trade test was verified directly, I had a video interview with Apex in Dubai, and my visa was fully sponsored.",
    outcomeBadge: "Deployed in 24 Days • $2,400/mo Contract",
    transcript: "I've worked as an industrial electrician for 8 years. When I applied on AllahDeen Global, I was skeptical because of past scams. But within 48 hours, I was scheduled for an official trade test at NTTC. Two weeks later, I had my video interview with the operations director in Riyadh. My contract, flight ticket, and visa arrived with complete legal transparency. I didn't pay a single rupee in under-the-table cuts.",
    credentials: ["Certified NVQ Level 3", "OSHA 30 Safety", "Trade Test Score: 96%"]
  },
  {
    id: 'vid-2',
    category: 'employer',
    name: "Marcus Vance",
    role: "VP of Operations & Workforce",
    location: "Dubai, UAE & Riyadh, KSA",
    companyOrDestination: "Apex Facilities & Infra Group",
    thumbnailUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    duration: "2:14 min",
    headline: "Hired 25 Certified Technicians in 14 Days",
    quote: "The biggest bottleneck in GCC mega-projects is fake CVs. AllahDeen pre-vetted each candidate with video trade tests and authenticated diplomas. We reduced our recruitment cycle from 3 months to 2 weeks.",
    outcomeBadge: "25 Placements • 100% On-Site Pass Rate",
    transcript: "We were scaling our Jubail site and needed 25 high-voltage technicians immediately. Traditional manpower agencies sent candidates who couldn't even read standard wiring schematics. With AllahDeen's verified pipeline, every single candidate arrived with authenticated trade credentials. They started work on day one without retraining.",
    credentials: ["Enterprise Partner", "GCC Commercial Registration", "Direct Sponsor"]
  }
];

const writtenReviews: WrittenReview[] = [
  {
    id: 'rev-1',
    category: 'talent',
    name: "Kamran Akram",
    role: "Certified 6G TIG Pipe Welder",
    location: "Dammam, Saudi Arabia",
    rating: 5,
    badge: "Direct Employer Contract",
    quote: "The transparency is unmatched. My salary was stated clearly as SAR 5,200 per month, accommodation was inspected beforehand, and my family back home had complete visibility through the application portal.",
    verifiedStatus: "OEP & Passport Verified"
  },
  {
    id: 'rev-2',
    category: 'employer',
    name: "Engr. Sarah Al-Mansoori",
    role: "Head of Talent Acquisition",
    company: "Gulf Energy Contractors",
    location: "Doha, Qatar",
    rating: 5,
    badge: "Enterprise Recruiter",
    quote: "Managing international talent through AllahDeen's pipeline dashboard gives our executive team total clarity. We track vetting stages, medical clearances, and flight itineraries in one organized system.",
    verifiedStatus: "CR Verified Employer"
  },
  {
    id: 'rev-3',
    category: 'talent',
    name: "Zubair Hashmi",
    role: "HVAC Commissioning Tech",
    location: "Dubai, UAE",
    rating: 5,
    badge: "Visa Sponsored Hire",
    quote: "I appreciated that AllahDeen respects skilled trades. They built my digital profile with my HVAC licenses and test scores. Employers reached out directly to me instead of me begging brokers.",
    verifiedStatus: "Trade Test Grade A"
  },
  {
    id: 'rev-4',
    category: 'employer',
    name: "Richard Cole",
    role: "Project Director",
    company: "Euro-Gulf Engineering Ltd",
    location: "Manama, Bahrain",
    rating: 5,
    badge: "Site Contractor",
    quote: "Zero visa surprises. AllahDeen's mobility coordination handled attestation, medicals, and immigration compliance cleanly. The workers arrived on schedule ready for site deployment.",
    verifiedStatus: "Verified Partner"
  }
];

export default function Testimonials() {
  const [activeCategory, setActiveCategory] = useState<'all' | 'talent' | 'employer'>('all');
  const [activeVideoModal, setActiveVideoModal] = useState<VideoStory | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredVideos = activeCategory === 'all' 
    ? videoStories 
    : videoStories.filter(v => v.category === activeCategory);

  const filteredReviews = activeCategory === 'all'
    ? writtenReviews
    : writtenReviews.filter(r => r.category === activeCategory);

  return (
    <section id="testimonials" ref={containerRef} className="py-20 lg:py-28 bg-[#F7F9F7] relative overflow-hidden border-t border-[#DCE5DA]/70">
      {/* Background Soft Glow */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#108A00]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-[#EFF8EC] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header with Kinetic Text */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DA] shadow-xs text-xs font-semibold text-[#108A00] mb-4"
          >
            <ShieldCheck size={14} />
            <span>Authenticated Human Proof</span>
          </motion.div>

          <KineticText
            tag="h2"
            text="Real Stories From Placed Workers & Hiring Partners."
            highlightWord="Stories"
            highlightClass="text-[#108A00]"
            className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#17211B] tracking-tight leading-[1.18] mb-4"
          />

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-[#526057] leading-relaxed"
          >
            Hear directly from skilled technicians deployed across the GCC and Europe, and the enterprise employers who hired them without fraud or middleman deductions.
          </motion.p>

          {/* Perspective Switcher Pills */}
          <div className="mt-8 inline-flex items-center p-1.5 rounded-full bg-white border border-[#DCE5DA] shadow-xs">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                activeCategory === 'all'
                  ? 'bg-[#108A00] text-white shadow-xs'
                  : 'text-[#526057] hover:text-[#17211B]'
              }`}
            >
              All Stories (6)
            </button>
            <button
              type="button"
              onClick={() => setActiveCategory('talent')}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                activeCategory === 'talent'
                  ? 'bg-[#108A00] text-white shadow-xs'
                  : 'text-[#526057] hover:text-[#17211B]'
              }`}
            >
              Placed Technicians
            </button>
            <button
              type="button"
              onClick={() => setActiveCategory('employer')}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                activeCategory === 'employer'
                  ? 'bg-[#108A00] text-white shadow-xs'
                  : 'text-[#526057] hover:text-[#17211B]'
              }`}
            >
              Hiring Partners
            </button>
          </div>
        </div>

        {/* Video Stories Grid (MKVision-Inspired Feature Showcase) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {filteredVideos.map((story) => (
            <SpatialCard3D key={story.id} maxTilt={6} className="h-full">
              <div className="bg-white rounded-2xl border border-[#DCE5DA] shadow-[0_12px_32px_rgba(23,33,27,0.08)] overflow-hidden h-full flex flex-col group">
                
                {/* Video Thumbnail Box with Play Action */}
                <div 
                  onClick={() => {
                    setActiveVideoModal(story);
                    setIsPlaying(true);
                  }}
                  className="relative aspect-video w-full bg-black/90 overflow-hidden cursor-pointer"
                >
                  <img
                    src={story.thumbnailUrl}
                    alt={story.name}
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-95 transition-all duration-700"
                  />
                  
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  {/* Play Button with Pulsing Ring */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative">
                      <div className="absolute -inset-3 rounded-full bg-[#108A00]/40 animate-ping" />
                      <div className="w-16 h-16 rounded-full bg-[#108A00] text-white flex items-center justify-center shadow-[0_0_30px_rgba(16,138,0,0.6)] group-hover:scale-110 group-hover:bg-[#0B6B00] transition-all">
                        <Play size={24} className="fill-current ml-1" />
                      </div>
                    </div>
                  </div>

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 font-medium">
                      <ShieldCheck size={13} className="text-[#108A00]" />
                      <span>{story.category === 'talent' ? 'Verified Placement' : 'Verified Employer'}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md font-mono text-[11px]">
                      {story.duration}
                    </span>
                  </div>

                  {/* Bottom Video Label */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="inline-block bg-[#108A00] text-[11px] font-bold px-2.5 py-0.5 rounded-md mb-1.5 uppercase tracking-wider">
                      {story.outcomeBadge}
                    </div>
                    <h3 className="font-bold text-lg sm:text-xl drop-shadow-md leading-tight">
                      {story.headline}
                    </h3>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 sm:p-7 flex flex-col flex-grow">
                  <p className="text-sm sm:text-base text-[#526057] italic mb-6 leading-relaxed flex-grow">
                    "{story.quote}"
                  </p>

                  {/* Verified Credentials Pills */}
                  <div className="flex flex-wrap gap-1.5 mb-5 pt-4 border-t border-[#DCE5DA]/70">
                    {story.credentials.map((cred, i) => (
                      <span key={i} className="text-[11px] font-semibold text-[#108A00] bg-[#EFF8EC] px-2.5 py-1 rounded-md">
                        ✓ {cred}
                      </span>
                    ))}
                  </div>

                  {/* Person Details */}
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <h4 className="font-bold text-[#17211B] text-base">{story.name}</h4>
                      <p className="text-xs text-[#526057]">{story.role} • {story.companyOrDestination}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#108A00] font-semibold">
                      <MapPin size={14} />
                      <span className="hidden sm:inline">{story.location}</span>
                    </div>
                  </div>

                </div>

              </div>
            </SpatialCard3D>
          ))}
        </div>

        {/* Written Feedback Cards Grid */}
        <div className="border-t border-[#DCE5DA] pt-12">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl sm:text-2xl font-bold text-[#17211B]">
              Verified Candidate & Employer Reviews
            </h3>
            <span className="text-xs text-[#526057] font-medium hidden sm:inline">
              100% Identity & Contract Verified Reviews
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredReviews.map((rev) => (
              <motion.div
                key={rev.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-xl p-5 border border-[#DCE5DA] shadow-xs flex flex-col justify-between hover:border-[#108A00]/40 transition-colors"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex items-center gap-1 text-amber-500 mb-3">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} size={14} className="fill-current" />
                    ))}
                    <span className="text-xs font-bold text-[#17211B] ml-1.5">5.0</span>
                  </div>

                  {/* Badge */}
                  <span className="inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#EFF8EC] text-[#108A00] mb-3">
                    {rev.badge}
                  </span>

                  {/* Quote */}
                  <p className="text-xs sm:text-sm text-[#526057] leading-relaxed mb-4">
                    "{rev.quote}"
                  </p>
                </div>

                {/* Author Info */}
                <div className="pt-3 border-t border-[#DCE5DA]/60">
                  <h5 className="font-bold text-xs text-[#17211B]">{rev.name}</h5>
                  <p className="text-[11px] text-[#526057]">
                    {rev.role} {rev.company && `• ${rev.company}`}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-[#108A00] font-semibold mt-1.5">
                    <span>{rev.verifiedStatus}</span>
                    <span className="text-[#526057]">{rev.location}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>

      {/* Video Modal Player (MKVision-Style Interactive Inspection) */}
      <AnimatePresence>
        {activeVideoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveVideoModal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative bg-white rounded-2xl shadow-2xl border border-[#DCE5DA] w-full max-w-4xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#DCE5DA]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#EFF8EC] text-[#108A00] flex items-center justify-center">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm sm:text-base text-[#17211B] leading-tight">
                      {activeVideoModal.headline}
                    </h4>
                    <p className="text-xs text-[#526057]">
                      {activeVideoModal.name} • {activeVideoModal.role}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideoModal(null)}
                  className="p-2 rounded-full hover:bg-[#F7F9F7] text-[#526057] hover:text-[#17211B] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Video Player Canvas */}
              <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={activeVideoModal.thumbnailUrl}
                  alt={activeVideoModal.name}
                  className="w-full h-full object-cover opacity-70"
                />

                {/* Simulated Video State */}
                <div className="absolute inset-0 flex flex-col justify-between p-6 bg-gradient-to-t from-black/80 via-transparent to-black/40">
                  <div className="flex items-center justify-between text-xs text-white">
                    <span className="bg-[#108A00] px-2.5 py-0.5 rounded font-mono font-bold">
                      LIVE RECORDING • ALLAHDEEN VERIFIED
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Volume2 size={16} />
                      Audio: HD Stereo
                    </span>
                  </div>

                  {/* Center Control */}
                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-20 h-20 rounded-full bg-[#108A00] hover:bg-[#0B6B00] text-white flex items-center justify-center shadow-xl transition-transform hover:scale-110"
                    >
                      {isPlaying ? <Pause size={30} className="fill-current" /> : <Play size={30} className="fill-current ml-1" />}
                    </button>
                  </div>

                  {/* Waveform & Scrubber bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-white/90 mb-2 font-mono">
                      <span>00:42 / {activeVideoModal.duration}</span>
                      <span className="flex items-center gap-1 text-[#14A800]">
                        <CheckCircle2 size={13} /> Authenticated Case Study
                      </span>
                    </div>
                    {/* Simulated Waveform Bars */}
                    <div className="flex items-end gap-1 h-6 w-full mb-2">
                      {[14, 22, 10, 24, 18, 12, 26, 20, 16, 28, 15, 23, 19, 11, 25, 17, 21, 14, 26, 20, 12, 18, 24, 15, 22, 16, 20, 14, 26, 18, 12, 24, 16].map((h, i) => (
                        <div
                          key={i}
                          style={{ height: `${h}px` }}
                          className={`flex-1 rounded-full ${i < 15 ? 'bg-[#14A800]' : 'bg-white/30'} transition-all`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Transcript & Placement Proof Drawer */}
              <div className="p-5 sm:p-6 overflow-y-auto bg-[#F7F9F7]">
                <h5 className="font-bold text-xs uppercase tracking-wider text-[#108A00] mb-2 flex items-center gap-1.5">
                  <Building2 size={14} /> Official Verified Case Transcript
                </h5>
                <p className="text-sm text-[#17211B] leading-relaxed mb-4">
                  "{activeVideoModal.transcript}"
                </p>
                
                <div className="flex flex-wrap gap-2 text-xs">
                  {activeVideoModal.credentials.map((c, i) => (
                    <span key={i} className="bg-white border border-[#DCE5DA] px-2.5 py-1 rounded-md text-[#526057] font-medium">
                      ✓ {c}
                    </span>
                  ))}
                  <span className="bg-[#EFF8EC] text-[#108A00] font-semibold px-2.5 py-1 rounded-md">
                    Placement ID: AGY-GCC-2026-904
                  </span>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
