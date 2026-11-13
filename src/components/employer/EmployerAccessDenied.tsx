import { Building2, ShieldAlert, ArrowLeft, Clock, Users } from 'lucide-react';

type EmployerAccessDeniedProps = {
  userEmail?: string;
  onReturnHome: () => void;
};

export default function EmployerAccessDenied({
  userEmail,
  onReturnHome,
}: EmployerAccessDeniedProps) {
  return (
    <div className="min-h-screen bg-[#F8FAF7] flex items-center justify-center p-6 text-[#17211B]">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[#DCE5DA] p-8 shadow-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert size={32} />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#17211B] mb-3">
          Employer Authorization Required
        </h1>

        <p className="text-sm text-[#526057] mb-6 leading-relaxed">
          {userEmail ? (
            <>
              Your signed-in account (<strong className="text-[#17211B]">{userEmail}</strong>) does not have an
              Admin-approved Employer or Job Provider role.
            </>
          ) : (
            <>You must be signed in with an approved Employer account to access Employer tools.</>
          )}
        </p>

        <div className="bg-[#EFF8EC] border border-[#108A00]/20 rounded-xl p-4 text-left text-xs text-[#17211B] space-y-2 mb-6">
          <div className="flex items-start gap-2">
            <Users size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Platform Policy:</strong> All users initially register as Job Seekers and request an Employer role
              from their dashboard.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Clock size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Moderation Safeguard:</strong> Pending or rejected Employer applicants cannot publish job postings,
              moderate listings, or access candidate applications.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Building2 size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Enterprise Vetting:</strong> Employer verification requires platform administrative review of company
              credentials before marketplace recruitment tools are enabled.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onReturnHome}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#17211B] text-white hover:bg-[#25362C] text-sm font-semibold transition-all shadow-sm"
        >
          <ArrowLeft size={16} />
          Return to Marketplace
        </button>
      </div>
    </div>
  );
}

