import { GraduationCap, ShieldAlert, ArrowLeft, Clock, Users } from 'lucide-react';

type InstitutionAccessDeniedProps = {
  userEmail?: string;
  onReturnHome: () => void;
};

export default function InstitutionAccessDenied({
  userEmail,
  onReturnHome,
}: InstitutionAccessDeniedProps) {
  return (
    <div className="min-h-screen bg-[#F8FAF7] flex items-center justify-center p-6 text-[#17211B]">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[#DCE5DA] p-8 shadow-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert size={32} />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#17211B] mb-3">
          Training Institution Authorization Required
        </h1>

        <p className="text-sm text-[#526057] mb-6 leading-relaxed">
          {userEmail ? (
            <>
              Your signed-in account (<strong className="text-[#17211B]">{userEmail}</strong>) does not have an
              Admin-approved Training Institution role.
            </>
          ) : (
            <>You must be signed in with an approved Training Institution account to access course management tools.</>
          )}
        </p>

        <div className="bg-[#EFF8EC] border border-[#108A00]/20 rounded-xl p-4 text-left text-xs text-[#17211B] space-y-2 mb-6">
          <div className="flex items-start gap-2">
            <Users size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Platform Policy:</strong> Training Institution privileges require platform verification of accreditation,
              trade certification licenses, and instructional capacity.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Clock size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Admin Review:</strong> Pending or rejected Training Institution applications cannot publish vocational
              courses or access instructional management features.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <GraduationCap size={16} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              <strong>Learner LMS Access:</strong> Learners seeking to study and browse accredited programs can access the
              Learner LMS Dashboard and public catalogue directly.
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

