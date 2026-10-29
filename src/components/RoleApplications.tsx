import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, Building2, Clock3, FileText, GraduationCap, LoaderCircle, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

type RoleType = 'agent' | 'employer' | 'training_institution';
type RequestStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
type FormValues = Record<string, string>;

type RoleRequest = {
  id: string;
  role_type: RoleType;
  form_data: FormValues;
  status: RequestStatus;
  submitted_at: string | null;
  reviewer_id: string | null;
  reviewed_at: string | null;
  review_reason: string | null;
  created_at: string;
  updated_at: string;
};

type RequestHistory = {
  id: string;
  request_id: string;
  action: string;
  previous_status: string | null;
  new_status: string;
  reason: string | null;
  created_at: string;
};

type Field = {
  key: string;
  label: string;
  required?: boolean;
  type?: 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'select';
  options?: string[];
};

const roles: {
  id: RoleType;
  name: string;
  description: string;
  detail: string;
  icon: typeof Users;
}[] = [
  {
    id: 'agent',
    name: 'Agent',
    description: 'Guide linked Job Seekers and support their applications.',
    detail: 'Agent access is granted only after Admin approval. Agents can guide linked candidates but cannot edit their profile or documents.',
    icon: Users,
  },
  {
    id: 'employer',
    name: 'Employer / Job Provider',
    description: 'Represent an organization or business seeking talent.',
    detail: 'An approved Employer role is separate from your Job Seeker account. Employer tools are not available while your request is pending.',
    icon: Building2,
  },
  {
    id: 'training_institution',
    name: 'Training Institution',
    description: 'Represent an institution offering professional training.',
    detail: 'An approved Training Institution role is separate from your Job Seeker account. Institution tools are not available while your request is pending.',
    icon: GraduationCap,
  },
];

const fieldsByRole: Record<RoleType, Field[]> = {
  agent: [
    { key: 'full_name', label: 'Full name', required: true },
    { key: 'email', label: 'Email address', type: 'email', required: true },
    { key: 'phone', label: 'Phone number', type: 'tel', required: true },
    { key: 'current_country', label: 'Country', required: true },
    { key: 'current_city', label: 'City', required: true },
    { key: 'experience', label: 'Relevant experience', type: 'textarea', required: true },
    { key: 'areas_of_operation', label: 'Areas of operation', type: 'textarea', required: true },
  ],
  employer: [
    { key: 'employer_type', label: 'Employer type', type: 'select', options: ['Company', 'Individual'], required: true },
    { key: 'organization_name', label: 'Company or individual name', required: true },
    { key: 'registration_details', label: 'Company registration details' },
    { key: 'representative_name', label: 'Representative / contact person', required: true },
    { key: 'contact_email', label: 'Contact email', type: 'email', required: true },
    { key: 'contact_phone', label: 'Contact phone', type: 'tel', required: true },
    { key: 'country', label: 'Country', required: true },
    { key: 'city', label: 'City', required: true },
    { key: 'website', label: 'Website', type: 'url' },
  ],
  training_institution: [
    { key: 'institution_name', label: 'Institution name', required: true },
    { key: 'institution_type', label: 'Institution type', required: true },
    { key: 'registration_details', label: 'Registration details', required: true },
    { key: 'description', label: 'Institution description', type: 'textarea', required: true },
    { key: 'website', label: 'Website', type: 'url' },
    { key: 'country', label: 'Country', required: true },
    { key: 'city', label: 'City', required: true },
    { key: 'contact_person', label: 'Contact person', required: true },
    { key: 'contact_email', label: 'Contact email', type: 'email', required: true },
    { key: 'contact_phone', label: 'Contact phone', type: 'tel', required: true },
  ],
};

const statusNames: Record<RequestStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under review',
  approved: 'Approved',
  rejected: 'Rejected',
};

const statusClassNames: Record<RequestStatus, string> = {
  draft: 'bg-slate-100 text-slate-700',
  submitted: 'bg-blue-50 text-blue-800',
  under_review: 'bg-blue-50 text-blue-800',
  approved: 'bg-[#EFF8EC] text-[#24551C]',
  rejected: 'bg-amber-50 text-amber-900',
};

const inputClassName =
  'mt-1.5 w-full rounded-xl border border-[#DCE5DA] bg-white px-3.5 py-3 text-sm text-[#17211B] focus:border-[#108A00] focus:outline-none focus:ring-2 focus:ring-[#108A00]/20';
const buttonClassName =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#108A00] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B6B00] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]';
const quietButtonClassName =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[#DCE5DA] bg-white px-4 py-2.5 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F7F9F7] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]';

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : 'Please try again.';
}

function statusLabel(status: RequestStatus): string {
  return statusNames[status];
}

export default function RoleApplications({ userId }: { userId: string }) {
  const [requests, setRequests] = useState<RoleRequest[]>([]);
  const [history, setHistory] = useState<RequestHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeRole, setActiveRole] = useState<RoleType | null>(null);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormValues>({});
  const [step, setStep] = useState<'form' | 'review'>('form');
  const [expandedRole, setExpandedRole] = useState<RoleType | null>(null);
  const [workspaceRole, setWorkspaceRole] = useState<RoleType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      const requestResult = await supabase
        .from('additional_role_requests')
        .select('id, role_type, form_data, status, submitted_at, reviewer_id, reviewed_at, review_reason, created_at, updated_at')
        .eq('applicant_id', userId)
        .order('updated_at', { ascending: false });
      if (requestResult.error) throw requestResult.error;

      const loadedRequests = (requestResult.data ?? []) as RoleRequest[];
      setRequests(loadedRequests);
      if (loadedRequests.length) {
        const historyResult = await supabase
          .from('additional_role_request_history')
          .select('id, request_id, action, previous_status, new_status, reason, created_at')
          .in('request_id', loadedRequests.map((request) => request.id))
          .order('created_at', { ascending: false });
        if (historyResult.error) throw historyResult.error;
        setHistory((historyResult.data ?? []) as RequestHistory[]);
      } else {
        setHistory([]);
      }
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(`Could not load role applications. ${messageFromError(error)}`);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => active ? loadRequests() : undefined);
    return () => {
      active = false;
    };
  }, [loadRequests]);

  const latestRequestByRole = useMemo(() => {
    const latest = new Map<RoleType, RoleRequest>();
    for (const request of requests) {
      const current = latest.get(request.role_type);
      if (!current || request.updated_at > current.updated_at) latest.set(request.role_type, request);
    }
    return latest;
  }, [requests]);

  const saveApplication = async (submitRequest: boolean) => {
    if (!activeRole) return;
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const { error } = await supabase.rpc('save_additional_role_request', {
        request_id: activeRequestId,
        requested_role: activeRole,
        request_data: formData,
        submit_request: submitRequest,
      });
      if (error) throw error;

      if (submitRequest) {
        setSuccessMessage('Your application was submitted to Admin for review.');
      } else {
        setSuccessMessage('Your application draft was saved.');
      }

      await loadRequests();
      if (submitRequest) {
        setActiveRole(null);
        setActiveRequestId(null);
        setStep('form');
      } else {
        setActiveRole(null);
        setActiveRequestId(null);
        setStep('form');
      }
    } catch (error) {
      setErrorMessage(`Could not ${submitRequest ? 'submit' : 'save'} this application. ${messageFromError(error)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const startApplication = (role: RoleType) => {
    const existing = latestRequestByRole.get(role);
    if (existing && (existing.status === 'draft' || existing.status === 'rejected')) {
      setActiveRequestId(existing.id);
      setFormData({ ...existing.form_data });
    } else {
      setActiveRequestId(crypto.randomUUID());
      setFormData({});
    }
    setActiveRole(role);
    setStep('form');
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const updateField = (key: string, value: string) => {
    setFormData((current) => ({ ...current, [key]: value }));
  };

  const activeRequest = activeRequestId ? requests.find((request) => request.id === activeRequestId) : undefined;
  const activeRoleInfo = roles.find((role) => role.id === activeRole);

  const handleReviewStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStep('review');
  };

  return (
    <section id="additional-roles" className="mt-8" aria-labelledby="additional-roles-title">
      {errorMessage && (
        <p role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMessage}
        </p>
      )}
      {successMessage && !activeRole && (
        <p role="status" className="mb-4 rounded-2xl border border-[#BBDDB3] bg-[#EFF8EC] px-4 py-3 text-sm text-[#24551C]">
          {successMessage}
        </p>
      )}

      {activeRole && activeRoleInfo ? (
        <div className="rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm sm:p-7">
          <button type="button" onClick={() => { setActiveRole(null); setStep('form'); }} className={quietButtonClassName}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to opportunities
          </button>
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">Additional role application</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17211B]">{activeRoleInfo.name}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#526057]">
              This request will be reviewed by Admin. Your active account remains Job Seeker until approval.
            </p>
          </div>

          {activeRequest?.review_reason && activeRequest.status === 'rejected' && (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="font-semibold">Admin requested changes</p>
              <p className="mt-1 leading-6">{activeRequest.review_reason}</p>
            </div>
          )}

          {step === 'form' ? (
            <form onSubmit={handleReviewStep} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {fieldsByRole[activeRole].map((field) => (
                  <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                    <label htmlFor={`role-${activeRole}-${field.key}`} className="text-sm font-medium text-[#17211B]">
                      {field.label}{field.required && <span className="ml-1 text-[#108A00]">*</span>}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        id={`role-${activeRole}-${field.key}`}
                        required={field.required}
                        rows={4}
                        value={formData[field.key] ?? ''}
                        onChange={(event) => updateField(field.key, event.target.value)}
                        className={inputClassName}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        id={`role-${activeRole}-${field.key}`}
                        required={field.required}
                        value={formData[field.key] ?? ''}
                        onChange={(event) => updateField(field.key, event.target.value)}
                        className={inputClassName}
                      >
                        <option value="">Select…</option>
                        {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    ) : (
                      <input
                        id={`role-${activeRole}-${field.key}`}
                        type={field.type ?? 'text'}
                        required={field.required}
                        value={formData[field.key] ?? ''}
                        onChange={(event) => updateField(field.key, event.target.value)}
                        className={inputClassName}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-dashed border-[#C7D3C4] bg-[#F7F9F7] p-4">
                <div className="flex items-start gap-3">
                  <FileText size={19} className="mt-0.5 shrink-0 text-[#526057]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#17211B]">Role-specific document checklist</p>
                    <p className="mt-1 text-sm leading-6 text-[#526057]">
                      Awaiting Admin configuration. No role-specific documents are being requested until the organization confirms its requirements.
                    </p>
                  </div>
                </div>
              </div>

              {successMessage && (
                <p role="status" className="rounded-xl border border-[#BBDDB3] bg-[#EFF8EC] px-4 py-3 text-sm text-[#24551C]">
                  {successMessage}
                </p>
              )}
              <div className="flex flex-wrap gap-3 border-t border-[#E8EEE6] pt-5">
                <button type="button" disabled={isSaving} onClick={() => void saveApplication(false)} className={quietButtonClassName}>
                  {isSaving ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : null}
                  Save draft
                </button>
                <button type="submit" disabled={isSaving} className={buttonClassName}>
                  Review application <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-6">
              <div className="rounded-2xl border border-[#DCE5DA] bg-[#F7F9F7] p-4 sm:p-6">
                <h3 className="text-lg font-semibold text-[#17211B]">Review before submitting</h3>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  {fieldsByRole[activeRole].map((field) => (
                    <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                      <dt className="text-xs font-medium text-[#718074]">{field.label}</dt>
                      <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-[#17211B]">{formData[field.key] || 'Not provided'}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#526057]">
                After submission, you cannot edit this request while Admin is reviewing it. Approval is required before role permissions or workspace access are granted.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" disabled={isSaving} onClick={() => setStep('form')} className={quietButtonClassName}>
                  <ArrowLeft size={16} aria-hidden="true" /> Edit application
                </button>
                <button type="button" disabled={isSaving} onClick={() => void saveApplication(true)} className={buttonClassName}>
                  {isSaving
                    ? <><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Submitting…</>
                    : 'Submit to Admin'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">Grow with AllahDeen Global</p>
            <h2 id="additional-roles-title" className="mt-2 text-2xl font-semibold tracking-tight text-[#17211B]">Expand your opportunities</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#526057]">
              Apply for additional roles while keeping your Job Seeker account. Each request is reviewed separately; pending applications do not grant role access.
            </p>
          </div>

          {isLoading ? (
            <div role="status" className="flex min-h-28 items-center justify-center gap-2 rounded-2xl border border-[#DCE5DA] bg-white text-sm text-[#526057]">
              <LoaderCircle size={18} className="animate-spin text-[#108A00]" aria-hidden="true" /> Loading role applications…
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-3">
              {roles.map((role) => {
                const request = latestRequestByRole.get(role.id);
                const approved = request?.status === 'approved';
                const locked = Boolean(request && ['submitted', 'under_review', 'approved'].includes(request.status));
                const Icon = role.icon;
                const roleHistory = request ? history.filter((event) => event.request_id === request.id) : [];
                return (
                  <article key={role.id} className="flex flex-col rounded-3xl border border-[#DCE5DA] bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF8EC] text-[#108A00]">
                        <Icon size={21} aria-hidden="true" />
                      </span>
                      {request && (
                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClassNames[request.status]}`}>
                          {approved && <BadgeCheck size={14} className="mr-1 inline" aria-hidden="true" />}
                          {statusLabel(request.status)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-[#17211B]">{role.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[#526057]">{role.description}</p>

                    {expandedRole === role.id && (
                      <p className="mt-3 rounded-xl bg-[#F7F9F7] p-3 text-xs leading-5 text-[#526057]">{role.detail}</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedRole(expandedRole === role.id ? null : role.id)}
                        className={quietButtonClassName}
                      >
                        {expandedRole === role.id ? 'Show less' : 'Learn more'}
                      </button>
                      {approved ? (
                        <button type="button" onClick={() => setWorkspaceRole(role.id)} className={buttonClassName}>
                          Open workspace
                        </button>
                      ) : locked ? (
                        <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#F7F9F7] px-3 text-xs font-medium text-[#526057]">
                          <Clock3 size={14} aria-hidden="true" />
                          {request?.status === 'submitted' ? `Submitted ${request.submitted_at ? new Date(request.submitted_at).toLocaleDateString() : ''}` : 'Awaiting Admin review'}
                        </span>
                      ) : (
                        <button type="button" onClick={() => startApplication(role.id)} className={buttonClassName}>
                          {request?.status === 'rejected' ? 'Resubmit' : request?.status === 'draft' ? 'Continue application' : 'Apply'}
                        </button>
                      )}
                    </div>

                    {request?.status === 'rejected' && request.review_reason && (
                      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
                        <p className="font-semibold">Admin’s reason</p>
                        <p className="mt-1">{request.review_reason}</p>
                      </div>
                    )}

                    {request && roleHistory.length > 0 && (
                      <details className="mt-4 border-t border-[#E8EEE6] pt-3">
                        <summary className="cursor-pointer text-xs font-semibold text-[#526057]">Request history ({roleHistory.length})</summary>
                        <ol className="mt-3 space-y-3">
                          {roleHistory.map((event) => (
                            <li key={event.id} className="text-xs leading-5 text-[#526057]">
                              <span className="font-medium text-[#17211B]">{event.action.replaceAll('_', ' ')}</span>
                              {' · '}{new Date(event.created_at).toLocaleString()}
                              {event.reason && <p className="mt-1 text-amber-900">{event.reason}</p>}
                            </li>
                          ))}
                        </ol>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {workspaceRole && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#17211B]/50 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setWorkspaceRole(null);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="workspace-placeholder-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">Role approved</p>
            <h2 id="workspace-placeholder-title" className="mt-2 text-xl font-semibold text-[#17211B]">{roles.find((role) => role.id === workspaceRole)?.name} workspace</h2>
            <p className="mt-3 text-sm leading-6 text-[#526057]">
              Your role is approved. This workspace is outside the current Job Seeker dashboard phase and will be connected when its module is available.
            </p>
            <button type="button" onClick={() => setWorkspaceRole(null)} className={`${buttonClassName} mt-5`}>Return to dashboard</button>
          </section>
        </div>
      )}
    </section>
  );
}
