import { Users, Building2, GraduationCap, ArrowRight, X } from 'lucide-react';

type RoleOption = 'agent' | 'employer' | 'training_institution';

type RoleSelectionModalProps = {
  open: boolean;
  onSelectRole: (role: RoleOption) => void;
  onContinueAsJobSeeker: () => void;
};

const roleOptions: Array<{
  id: RoleOption;
  title: string;
  description: string;
  icon: typeof Users;
}> = [
  {
    id: 'agent',
    title: 'Agent',
    description: 'Guide linked Job Seekers, manage candidate referrals, and submit applications on their behalf.',
    icon: Users,
  },
  {
    id: 'employer',
    title: 'Employer / Job Provider',
    description: 'Post verified job openings, review candidate applications, and hire global talent.',
    icon: Building2,
  },
  {
    id: 'training_institution',
    title: 'Training Institution',
    description: 'Offer accredited training programs, manage LMS courses, and issue certificates.',
    icon: GraduationCap,
  },
];

export default function RoleSelectionModal({
  open,
  onSelectRole,
  onContinueAsJobSeeker,
}: RoleSelectionModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-selection-title"
    >
      <div className="relative w-full max-w-xl rounded-3xl border border-[#DCE5DA] bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onContinueAsJobSeeker}
          aria-label="Close role selection"
          className="absolute right-4 top-4 rounded-full p-2 text-[#526057] transition-colors hover:bg-[#F7F9F7] hover:text-[#17211B]"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="mb-6 pr-8">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">
            Welcome to AllahDeen Global
          </p>
          <h2 id="role-selection-title" className="text-2xl font-bold tracking-tight text-[#17211B]">
            How would you like to use the platform?
          </h2>
          <p className="mt-1.5 text-sm text-[#526057]">
            You are signed in as a Job Seeker by default. Choose an additional role below if you would like to apply as a partner:
          </p>
        </div>

        <div className="space-y-3">
          {roleOptions.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectRole(option.id)}
                className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] p-4 text-left transition-all hover:border-[#108A00] hover:bg-[#EFF8EC]"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-[#DCE5DA] text-[#108A00] group-hover:border-[#BBDDB3]">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#17211B]">{option.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#526057]">{option.description}</p>
                  </div>
                </div>
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-[#718074] transition-transform group-hover:translate-x-0.5 group-hover:text-[#108A00]"
                />
              </button>
            );
          })}
        </div>

        <div className="mt-6 border-t border-[#E8EEE6] pt-4 text-center">
          <button
            type="button"
            onClick={onContinueAsJobSeeker}
            className="text-sm font-semibold text-[#526057] underline-offset-4 hover:text-[#17211B] hover:underline"
          >
            Continue as Job Seeker for now
          </button>
        </div>
      </div>
    </div>
  );
}
