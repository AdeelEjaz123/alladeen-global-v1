import {
  ArrowRight,
  Briefcase,
  Building2,
  Coins,
  Globe2,
  Handshake,
  ShieldCheck,
  Users,
} from 'lucide-react';

type HeroProps = {
  onNavigate: (path: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
};

export default function Hero({ onNavigate, onOpenAuth }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#F4F9F3] pt-24 pb-10 sm:pt-28 sm:pb-12">
      {/* Full-bleed Hero Background Image */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-right bg-no-repeat"
        style={{ backgroundImage: "url('/images/hero-bg.jpg')" }}
      />
      {/* Soft Left-to-Right Gradient Overlay for Crisp Text Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F4F9F3] via-[#F4F9F3]/90 to-[#F4F9F3]/10 lg:via-[#F4F9F3]/75 lg:to-transparent"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Column: Headline + 3 Action Cards */}
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#108A00]">
              GLOBAL TALENT. REAL OPPORTUNITIES.
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#17211B] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Connecting People to a{' '}
              <span className="text-[#0B6B00]">Brighter Future</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#526057]">
              Alladeen Global Talent is your trusted platform for verified international jobs, skilled workforce, and career growth. We connect talent, employers, and partners worldwide.
            </p>

            {/* 3 Action Cards */}
            <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => onNavigate('/jobs')}
                className="group flex flex-col justify-between rounded-2xl border border-[#D4E8CF] bg-[#EFF8EC] p-4 text-left transition-all hover:border-[#108A00] hover:shadow-md"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#108A00] text-white">
                    <Briefcase size={18} aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-bold text-[#17211B]">Build My Career</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#526057]">
                    Discover global opportunities and grow your career
                  </p>
                </div>
                <div className="mt-3 flex justify-end text-[#108A00] transition-transform group-hover:translate-x-1">
                  <ArrowRight size={16} aria-hidden="true" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/talent')}
                className="group flex flex-col justify-between rounded-2xl border border-[#D5E3F5] bg-[#EFF6FF] p-4 text-left transition-all hover:border-[#2563EB] hover:shadow-md"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8] text-white">
                    <Users size={18} aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-bold text-[#17211B]">Access Alladeen Global Talent</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#526057]">
                    Connect with verified talent from around the world
                  </p>
                </div>
                <div className="mt-3 flex justify-end text-[#1D4ED8] transition-transform group-hover:translate-x-1">
                  <ArrowRight size={16} aria-hidden="true" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="group flex flex-col justify-between rounded-2xl border border-[#F2E5B8] bg-[#FEFCE8] p-4 text-left transition-all hover:border-[#D97706] hover:shadow-md"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B45309] text-white">
                    <Coins size={18} aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-bold text-[#17211B]">Earn With Alladeen</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#526057]">
                    Join our partner network and earn through successful placements
                  </p>
                </div>
                <div className="mt-3 flex justify-end text-[#B45309] transition-transform group-hover:translate-x-1">
                  <ArrowRight size={16} aria-hidden="true" />
                </div>
              </button>
            </div>
          </div>

          {/* Right Column: Visual Trust Showcase */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#DCE5DA] bg-white p-6 shadow-[0_12px_40px_rgba(23,33,27,0.08)]">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#EFF8EC]" aria-hidden="true" />
              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF8EC] px-3 py-1 text-xs font-semibold text-[#108A00]">
                    <Globe2 size={14} aria-hidden="true" />
                    Talent Has No Borders
                  </span>
                  <span className="text-xs font-medium text-[#718074]">50+ Countries</span>
                </div>

                <div className="rounded-2xl border border-[#E8EEE6] bg-[#F8FAF7] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#718074]">
                    Verified Global Mobility
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#17211B]">
                    Pre-vetted Workforce &amp; Direct Employers
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#526057]">
                    Every candidate profile, credential, and employer listing is verified for safe international placement.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('/jobs')}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#DCE5DA] bg-white p-4 text-left transition-colors hover:border-[#108A00] hover:bg-[#F8FAF7]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#108A00] text-white">
                      <ShieldCheck size={20} aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#17211B]">Verified Employers &amp; Opportunities</p>
                      <p className="text-xs text-[#526057]">Browse active international openings</p>
                    </div>
                  </div>
                  <ArrowRight size={18} className="text-[#108A00]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Stats Strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E8EEE6] pt-8 sm:grid-cols-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF8EC] text-[#108A00]">
              <Users size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-[#17211B]">100,000+</p>
              <p className="text-xs text-[#526057]">Talented Professionals</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF8EC] text-[#108A00]">
              <Building2 size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-[#17211B]">1,000+</p>
              <p className="text-xs text-[#526057]">Verified Employers</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF8EC] text-[#108A00]">
              <Globe2 size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-[#17211B]">50+</p>
              <p className="text-xs text-[#526057]">Countries</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF8EC] text-[#108A00]">
              <Handshake size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-[#17211B]">98%</p>
              <p className="text-xs text-[#526057]">Success Rate</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
