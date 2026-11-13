import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

type AdminAccessDeniedProps = {
  user: User | null;
  onOpenAuth: () => void;
  onReturnHome: () => void;
};

export default function AdminAccessDenied({
  user,
  onOpenAuth,
  onReturnHome,
}: AdminAccessDeniedProps) {
  return (
    <div className="min-h-screen bg-[#F8FAF7] flex flex-col justify-center items-center px-4 py-16">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-[#DCE5DA] shadow-[0_4px_24px_rgba(23,33,27,0.06)] p-8 sm:p-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert size={34} />
        </div>

        <h1 className="text-2xl font-bold text-[#17211B] tracking-tight mb-3">
          Admin Authorization Required
        </h1>

        <p className="text-[#526057] text-sm leading-relaxed mb-6">
          {user ? (
            <>
              Your signed-in account (<span className="font-semibold text-[#17211B]">{user.email}</span>) does not have server-verified administrative privileges. The AllahDeen Global Admin Portal is restricted to platform operators.
            </>
          ) : (
            'You must sign in with a verified platform administrator account to access the AllahDeen Global Admin Portal.'
          )}
        </p>

        <div className="rounded-2xl bg-[#EFF8EC] border border-[#DCE5DA] p-4 text-xs text-[#24551C] text-left mb-6 space-y-1.5">
          <p className="font-semibold text-[#17211B]">Security & Compliance Note:</p>
          <p>
            Administrative permissions are enforced in the database via strictly controlled <code className="bg-white/80 px-1 py-0.5 rounded font-mono text-[11px]">platform_admins</code> records. Admin rights cannot be granted from the browser or client requests.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DCE5DA] bg-white px-5 py-2.5 text-sm font-semibold text-[#17211B] hover:bg-[#EFF8EC] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00]"
          >
            <ArrowLeft size={16} />
            Return to Marketplace
          </button>

          {!user && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#108A00] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B6B00] transition-colors shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#108A00]"
            >
              <LogIn size={16} />
              Sign in as Admin
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
