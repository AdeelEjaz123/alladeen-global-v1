import { ShieldAlert, ArrowLeft, Users, Clock } from 'lucide-react';

type AgentAccessDeniedProps = {
  userEmail?: string;
  onReturnHome: () => void;
};

export default function AgentAccessDenied({ userEmail, onReturnHome }: AgentAccessDeniedProps) {
  return (
    <div className="min-h-screen bg-[#F8FAF7] flex items-center justify-center p-6 text-[#17211B]">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[#DCE5DA] p-8 shadow-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert size={32} />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#17211B] mb-3">
          Agent Authorization Required
        </h1>

        <p className="text-sm text-[#526057] mb-6 leading-relaxed">
          {userEmail ? (
            <>
              Your account (<strong className="text-[#17211B]">{userEmail}</strong>) does not currently have an
              Admin-approved Agent role.
            </>
          ) : (
            <>You must be signed in with an approved Agent account to access this workspace.</>
          )}
        </p>

        <div className="bg-[#EFF8EC] border border-[#108A00]/20 rounded-xl p-4 text-left text-xs text-[#17211B] space-y-2 mb-6">
          <div className="flex items-start gap-2">
            <Users size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Platform Policy:</strong> Everyone signs up as a Job Seeker and may request an Agent role from
              their account dashboard.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Clock size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Admin Approval:</strong> Agent tools are strictly enabled only after explicit administrative review.
              Pending or rejected applicants remain Job Seekers.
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

