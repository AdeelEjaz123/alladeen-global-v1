import { useState, useEffect } from 'react';
import {
  Users,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  Link as LinkIcon,
} from 'lucide-react';
import { apiGet, apiSend } from '../../lib/api';

type AgentLinkResponse = {
  linked: boolean;
  link: {
    link_id: string;
    agent_id: string;
    linked_at: string;
    referral_code: string | null;
    agent_name: string;
  } | null;
};

export default function CandidateAgentCard() {
  const [data, setData] = useState<AgentLinkResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  useEffect(() => {
    let ignore = false;
    const fetchLink = async () => {
      try {
        const res = await apiGet<AgentLinkResponse>('/profile/agent-link');
        if (!ignore) {
          setData(res);
        }
      } catch {
        // ignore
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };
    void fetchLink();
    return () => {
      ignore = true;
    };
  }, [reloadTrigger]);

  const handleLinkAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralCodeInput.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await apiSend('/profile/agent-link', 'POST', {
        referral_code: referralCodeInput.trim().toUpperCase(),
      });
      setSuccessMessage('Successfully linked to your designated AllahDeen Agent!');
      setReferralCodeInput('');
      setReloadTrigger((count) => count + 1);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to link referral code.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return null;
  }

  return (
    <div className="mt-8 rounded-3xl border border-[#DCE5DA] bg-white p-6 sm:p-7 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF8EC] text-[#108A00]">
            <Users size={22} />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-[#17211B]">
              Career Agent Representation
            </h3>
            <p className="text-xs text-[#526057]">
              Link with an authorized AllahDeen Agent to guide your applications and career mobility.
            </p>
          </div>
        </div>

        {data?.linked && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EFF8EC] text-[#108A00] border border-[#108A00]/20">
            <CheckCircle2 size={13} />
            Linked
          </span>
        )}
      </div>

      {data?.linked && data.link ? (
        <div className="mt-5 rounded-2xl border border-[#E8EEE6] bg-[#F8FAF7] p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[#526057]">Assigned Agent</p>
              <p className="text-sm font-semibold text-[#17211B] mt-0.5">
                {data.link.agent_name}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#526057]">Agent Referral Code</p>
              <p className="text-sm font-mono font-bold text-[#108A00] mt-0.5">
                {data.link.referral_code || 'Assigned by Admin'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#526057]">Linked Since</p>
              <p className="text-sm text-[#17211B] mt-0.5">
                {new Date(data.link.linked_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E8EEE6] flex items-start gap-2 text-xs text-[#526057]">
            <ShieldCheck size={15} className="text-[#108A00] shrink-0 mt-0.5" />
            <span>
              Per AllahDeen Global policy, candidate-agent links are permanent to preserve career continuity.
              Only platform Administrators can manage or reassign relationships.
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <p className="text-sm text-[#526057] mb-4">
            If you were guided or referred by an authorized AllahDeen Agent, enter their referral code below. Once linked, your agent can view your candidate profile (excluding sensitive identity documents) and submit job opportunities on your behalf.
          </p>

          {errorMessage && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleLinkAgent} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={referralCodeInput}
                onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                placeholder="Enter Agent Referral Code (e.g. AG-123456)"
                disabled={isSubmitting}
                className="w-full px-4 py-2.5 rounded-xl border border-[#DCE5DA] bg-white text-sm text-[#17211B] placeholder:text-[#526057]/60 focus:outline-none focus:border-[#108A00] uppercase font-mono tracking-wider transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting || !referralCodeInput.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#108A00] hover:bg-[#0B6B00] text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Linking...
                </>
              ) : (
                <>
                  <LinkIcon size={16} />
                  Link to Agent
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
