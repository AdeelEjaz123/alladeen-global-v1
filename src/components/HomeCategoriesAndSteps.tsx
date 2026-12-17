import {
  ArrowRight,
  Factory,
  HardHat,
  HeartPulse,
  Laptop,
  Sprout,
  Truck,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';

type HomeCategoriesAndStepsProps = {
  onNavigate: (path: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
};

const categories = [
  { name: 'Construction & Engineering', icon: HardHat },
  { name: 'Driving & Transportation', icon: Truck },
  { name: 'Healthcare & Medical', icon: HeartPulse },
  { name: 'Hospitality & Tourism', icon: UtensilsCrossed },
  { name: 'IT & Technical', icon: Laptop },
  { name: 'Skilled Trades', icon: Wrench },
  { name: 'Manufacturing & Production', icon: Factory },
  { name: 'Agriculture & Farming', icon: Sprout },
];

export default function HomeCategoriesAndSteps({
  onNavigate,
  onOpenAuth,
}: HomeCategoriesAndStepsProps) {
  return (
    <>
      {/* Explore Opportunities: 8 Categories */}
      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#17211B]">
                Explore Opportunities
              </h2>
              <p className="mt-1 text-sm text-[#526057]">
                Find the right opportunities or the right talent, across top categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/jobs')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#108A00] hover:text-[#0B6B00]"
            >
              View All Categories <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => onNavigate('/jobs')}
                className="group flex flex-col items-center justify-center rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] px-3 py-5 text-center transition-all hover:border-[#108A00] hover:bg-[#EFF8EC] hover:shadow-xs"
              >
                <Icon
                  size={24}
                  aria-hidden="true"
                  className="text-[#17211B] transition-colors group-hover:text-[#108A00]"
                />
                <span className="mt-3 text-xs font-semibold leading-snug text-[#17211B]">
                  {name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How Alladeen Works: Compact 3-Step Bar */}
      <section className="border-t border-[#E8EEE6] bg-[#F8FAF7] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="shrink-0">
              <h2 className="text-xl font-bold text-[#17211B]">How Alladeen Works</h2>
              <p className="mt-0.5 text-xs font-medium text-[#526057]">
                Simple. Secure. Global.
              </p>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#108A00] text-xs font-bold text-white">
                  1
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#17211B]">Create Your Profile</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#526057]">
                    Sign up and tell us about yourself or your hiring needs.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#108A00] text-xs font-bold text-white">
                  2
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#17211B]">Explore Opportunities</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#526057]">
                    Browse verified jobs or search for the right talent.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#108A00] text-xs font-bold text-white">
                  3
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#17211B]">Connect &amp; Grow</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#526057]">
                    Work together and achieve your global goals.
                  </p>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 rounded-full border border-[#108A00] bg-white px-5 py-2.5 text-sm font-semibold text-[#108A00] transition-colors hover:bg-[#108A00] hover:text-white"
              >
                Get Started Today <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
