import { useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ShieldCheck,
  FileCheck,
  Users,
  Award,
  History,
  LayoutDashboard,
  LogOut,
  ArrowLeft,
  X,
  CheckCircle2,
  Download,
  LoaderCircle,
  Eye,
  FileText,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { apiGet, apiSend, apiDownload } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import type {
  AdminOverview,
  AdminDocument,
  AdminProfile,
  AdminRoleRequest,
  AdminAuditLog,
  CandidateFullDetail,
} from './adminTypes';
import AdminOverviewTab from './AdminOverviewTab';
import AdminDocumentsTab from './AdminDocumentsTab';
import AdminCandidatesTab from './AdminCandidatesTab';
import AdminRoleRequestsTab from './AdminRoleRequestsTab';
import AdminAuditTab from './AdminAuditTab';

type AdminTab = 'overview' | 'documents' | 'candidates' | 'roles' | 'audit';

type AdminPortalProps = {
  user: User;
  onExitAdmin: () => void;
};

export default function AdminPortal({ user, onExitAdmin }: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [documents, setDocuments] = useState<AdminDocument[]>([]);
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [roleRequests, setRoleRequests] = useState<AdminRoleRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Document preview modal state
  const [previewingDoc, setPreviewingDoc] = useState<{
    doc: AdminDocument;
    objectUrl: string | null;
    isLoading: boolean;
    error: string | null;
  } | null>(null);

  // Document review decision modal state
  const [reviewingDoc, setReviewingDoc] = useState<AdminDocument | null>(null);
  const [docDecisionStatus, setDocDecisionStatus] = useState<'approved' | 'corrections_requested' | 'rejected'>('approved');
  const [docDecisionReason, setDocDecisionReason] = useState('');
  const [isSubmittingDocDecision, setIsSubmittingDocDecision] = useState(false);

  // Candidate detail drawer / review modal state
  const [inspectingCandidateId, setInspectingCandidateId] = useState<string | null>(null);
  const [candidateDetail, setCandidateDetail] = useState<CandidateFullDetail | null>(null);
  const [isLoadingCandidateDetail, setIsLoadingCandidateDetail] = useState(false);
  const [candidateDecisionStatus, setCandidateDecisionStatus] = useState<'approved' | 'corrections_requested'>('approved');
  const [candidateDecisionReason, setCandidateDecisionReason] = useState('');
  const [isSubmittingCandidateDecision, setIsSubmittingCandidateDecision] = useState(false);

  // Role request modal state
  const [inspectingRoleRequest, setInspectingRoleRequest] = useState<AdminRoleRequest | null>(null);
  const [roleDecisionStatus, setRoleDecisionStatus] = useState<'under_review' | 'approved' | 'rejected' | 'resubmission_required'>('approved');
  const [roleDecisionReason, setRoleDecisionReason] = useState('');
  const [isSubmittingRoleDecision, setIsSubmittingRoleDecision] = useState(false);
  const [agentTierInput, setAgentTierInput] = useState('');
  const [agentTierNotes, setAgentTierNotes] = useState('');
  const [isSavingTier, setIsSavingTier] = useState(false);

  // Cleanup object url
  useEffect(() => {
    return () => {
      if (previewingDoc?.objectUrl) {
        URL.revokeObjectURL(previewingDoc.objectUrl);
      }
    };
  }, [previewingDoc]);

  // Load all initial admin data
  const loadAdminData = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);
    setErrorMessage(null);

    try {
      const [overviewData, docsData, profilesData, roleData, auditData] = await Promise.all([
        apiGet<AdminOverview>('/admin/overview'),
        apiGet<AdminDocument[]>('/admin/documents?status=all'),
        apiGet<AdminProfile[]>('/admin/profiles?status=all'),
        apiGet<{ requests: AdminRoleRequest[] }>('/admin/role-requests?status=all'),
        apiGet<AdminAuditLog[]>('/admin/audit-logs'),
      ]);

      setOverview(overviewData);
      setDocuments(docsData);
      setProfiles(profilesData);
      setRoleRequests(roleData.requests ?? []);
      setAuditLogs(auditData);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to load admin portal records. Please ensure your session is active and try again.',
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadAdminData();
    });
    return () => {
      active = false;
    };
  }, [loadAdminData]);

  // Handle Document Preview
  const handlePreviewDocument = async (doc: AdminDocument) => {
    setPreviewingDoc({
      doc,
      objectUrl: null,
      isLoading: true,
      error: null,
    });

    try {
      const blob = await apiDownload(`/admin/documents/${doc.id}/file`);
      const url = URL.createObjectURL(blob);
      setPreviewingDoc({
        doc,
        objectUrl: url,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      setPreviewingDoc((prev) =>
        prev
          ? {
              ...prev,
              isLoading: false,
              error: err instanceof Error ? err.message : 'Unable to preview private document.',
            }
          : null,
      );
    }
  };

  const handleClosePreview = () => {
    if (previewingDoc?.objectUrl) {
      URL.revokeObjectURL(previewingDoc.objectUrl);
    }
    setPreviewingDoc(null);
  };

  // Submit Document Review
  const handleSubmitDocumentReview = async () => {
    if (!reviewingDoc) return;
    if (docDecisionStatus !== 'approved' && !docDecisionReason.trim()) {
      setErrorMessage('A reason is required when requesting changes or rejecting a document.');
      return;
    }

    setIsSubmittingDocDecision(true);
    setErrorMessage(null);
    try {
      await apiSend(`/admin/documents/${reviewingDoc.id}/review`, 'POST', {
        status: docDecisionStatus,
        reason: docDecisionReason.trim() || undefined,
      });
      setSuccessMessage(
        `Document "${reviewingDoc.file_name}" updated to ${docDecisionStatus.replace(/_/g, ' ')}.`,
      );
      setReviewingDoc(null);
      setDocDecisionReason('');
      await loadAdminData(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not submit document review.');
    } finally {
      setIsSubmittingDocDecision(false);
    }
  };

  // Inspect Full Candidate
  const handleInspectCandidate = async (profile: AdminProfile) => {
    setInspectingCandidateId(profile.user_id);
    setIsLoadingCandidateDetail(true);
    setCandidateDetail(null);
    try {
      const detail = await apiGet<CandidateFullDetail>(`/admin/profiles/${profile.user_id}`);
      setCandidateDetail(detail);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load full candidate profile.');
      setInspectingCandidateId(null);
    } finally {
      setIsLoadingCandidateDetail(false);
    }
  };

  // Submit Candidate Verification / Review
  const handleSubmitCandidateDecision = async (userId: string) => {
    if (candidateDecisionStatus === 'corrections_requested' && !candidateDecisionReason.trim()) {
      setErrorMessage('A reason is required when requesting profile corrections.');
      return;
    }

    setIsSubmittingCandidateDecision(true);
    setErrorMessage(null);
    try {
      await apiSend(`/admin/profiles/${userId}/review`, 'POST', {
        status: candidateDecisionStatus,
        reason: candidateDecisionReason.trim() || undefined,
      });
      setSuccessMessage(
        candidateDecisionStatus === 'approved'
          ? 'Candidate successfully verified! Verified Talent badge awarded.'
          : 'Candidate profile returned with corrections requested.',
      );
      setInspectingCandidateId(null);
      setCandidateDetail(null);
      setCandidateDecisionReason('');
      await loadAdminData(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not complete candidate verification.');
    } finally {
      setIsSubmittingCandidateDecision(false);
    }
  };

  // Unlink Candidate from Agent
  const handleUnlinkCandidateAgent = async (userId: string) => {
    try {
      await apiSend(`/admin/candidates/${userId}/agent`, 'DELETE');
      setSuccessMessage('Candidate unlinked from Agent successfully.');
      const detail = await apiGet<CandidateFullDetail>(`/admin/profiles/${userId}`);
      setCandidateDetail(detail);
      await loadAdminData(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to unlink candidate.');
    }
  };

  // Save Agent Tier
  const handleSaveAgentTier = async (agentId: string) => {
    if (!agentTierInput.trim()) return;
    setIsSavingTier(true);
    setErrorMessage(null);
    try {
      await apiSend(`/admin/agents/${agentId}/tier`, 'PUT', {
        tier_name: agentTierInput.trim(),
        notes: agentTierNotes.trim() || undefined,
      });
      setSuccessMessage(`Agent tier successfully set to "${agentTierInput.trim()}".`);
      setAgentTierInput('');
      setAgentTierNotes('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update agent tier.');
    } finally {
      setIsSavingTier(false);
    }
  };

  // Submit Role Decision
  const handleSubmitRoleDecision = async () => {
    if (!inspectingRoleRequest) return;
    if (['rejected', 'resubmission_required'].includes(roleDecisionStatus) && !roleDecisionReason.trim()) {
      setErrorMessage('A reason is required when rejecting or requesting resubmission.');
      return;
    }

    setIsSubmittingRoleDecision(true);
    setErrorMessage(null);
    try {
      await apiSend(`/admin/role-requests/${inspectingRoleRequest.id}/review`, 'POST', {
        status: roleDecisionStatus,
        reason: roleDecisionReason.trim() || undefined,
      });
      setSuccessMessage(
        `Role application updated to ${roleDecisionStatus.replace(/_/g, ' ')}. ${
          roleDecisionStatus === 'approved' ? 'Role grant issued in database.' : ''
        }`,
      );
      setInspectingRoleRequest(null);
      setRoleDecisionReason('');
      await loadAdminData(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not submit role decision.');
    } finally {
      setIsSubmittingRoleDecision(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(20,168,0,0.07),_transparent_34%),linear-gradient(180deg,_#F7FBF5_0%,_#F8FAF7_420px)] text-[#17211B] flex flex-col">
      {/* Admin Portal Header */}
      <header className="sticky top-0 z-40 border-b border-[#DCE5DA]/80 bg-white/90 shadow-[0_8px_28px_rgba(23,33,27,0.05)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Logo & Portal Badge */}
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-[#17211B] tracking-tight">
              AllahDeen<span className="text-[#108A00]">Global</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#17211B] text-white">
              <ShieldCheck size={13} className="text-[#108A00]" />
              Admin Portal
            </span>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => void loadAdminData(true)}
              disabled={isRefreshing}
              className="p-2 rounded-full text-[#526057] hover:text-[#17211B] hover:bg-[#EFF8EC] transition-colors"
              title="Refresh Records"
              aria-label="Refresh Records"
            >
              <RefreshCw size={16} className={isRefreshing ? 'animate-spin text-[#108A00]' : ''} />
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526057] hover:text-[#108A00] transition-colors py-1.5 px-3 rounded-full border border-[#DCE5DA] hover:bg-[#EFF8EC]"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Exit to</span> Candidate Portal
            </button>

            <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#DCE5DA] text-xs">
              <span className="w-2 h-2 rounded-full bg-[#108A00]" />
              <span className="text-[#526057] truncate max-w-[180px] font-medium" title={user.email ?? ''}>
                {user.email}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="p-2 rounded-full text-[#526057] hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[#E8EEE6]">
          <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto py-2.5" aria-label="Admin Sections">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              {
                id: 'documents',
                label: 'Document Review',
                icon: FileCheck,
                count: overview?.pendingDocuments,
              },
              {
                id: 'candidates',
                label: 'Candidate Verification',
                icon: Award,
                count: overview?.pendingProfiles,
              },
              {
                id: 'roles',
                label: 'Role Applications',
                icon: Users,
                count: overview?.pendingRoleRequests,
              },
              { id: 'audit', label: 'Audit History', icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={`inline-flex items-center gap-2 py-2 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#108A00] text-white shadow-xs'
                      : 'text-[#526057] hover:text-[#17211B] hover:bg-[#EFF8EC]'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-grow space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Error notification */}
        {errorMessage && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start justify-between gap-3 text-rose-900 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-rose-950">Administrative Error</p>
                <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="p-1 rounded-lg hover:bg-rose-100 text-rose-600"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Success notification */}
        {successMessage && (
          <div className="rounded-2xl bg-[#EFF8EC] border border-[#DCE5DA] p-4 flex items-start justify-between gap-3 text-[#24551C] text-xs">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#108A00] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#17211B]">Operation Confirmed</p>
                <p className="mt-0.5 leading-relaxed">{successMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              className="p-1 rounded-lg hover:bg-[#DCE5DA] text-[#526057]"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Tab Switcher */}
        {activeTab === 'overview' && (
          <AdminOverviewTab
            overview={overview}
            isLoading={isLoading}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'documents' && (
          <AdminDocumentsTab
            documents={documents}
            isLoading={isLoading}
            onPreviewDocument={(doc) => void handlePreviewDocument(doc)}
            onOpenReviewModal={(doc) => {
              setReviewingDoc(doc);
              setDocDecisionStatus(doc.review_status === 'pending_review' ? 'approved' : doc.review_status);
              setDocDecisionReason(doc.review_note ?? '');
            }}
            onRefresh={() => void loadAdminData(true)}
          />
        )}

        {activeTab === 'candidates' && (
          <AdminCandidatesTab
            profiles={profiles}
            isLoading={isLoading}
            onInspectCandidate={(profile) => void handleInspectCandidate(profile)}
            onOpenProfileDecision={(profile) => void handleInspectCandidate(profile)}
            onRefresh={() => void loadAdminData(true)}
          />
        )}

        {activeTab === 'roles' && (
          <AdminRoleRequestsTab
            roleRequests={roleRequests}
            isLoading={isLoading}
            onInspectRequest={(req) => setInspectingRoleRequest(req)}
            onOpenDecision={(req) => {
              setInspectingRoleRequest(req);
              setRoleDecisionStatus(req.status === 'submitted' ? 'approved' : (req.status as any));
              setRoleDecisionReason(req.review_reason ?? '');
            }}
            onRefresh={() => void loadAdminData(true)}
          />
        )}

        {activeTab === 'audit' && (
          <AdminAuditTab
            logs={auditLogs}
            isLoading={isLoading}
            onRefresh={() => void loadAdminData(true)}
          />
        )}
      </main>

      {/* 1. DOCUMENT PREVIEW MODAL */}
      {previewingDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/65 p-3 sm:p-6"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) handleClosePreview();
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEE6] p-4 sm:p-5">
              <div className="min-w-0 pr-4">
                <h3 className="text-base font-bold text-[#17211B] truncate">
                  {previewingDoc.doc.file_name}
                </h3>
                <p className="text-xs text-[#526057] mt-0.5">
                  Private Candidate Document · Authenticated Preview
                </p>
              </div>
              <div className="flex items-center gap-2">
                {previewingDoc.objectUrl && (
                  <a
                    href={previewingDoc.objectUrl}
                    download={previewingDoc.doc.file_name}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-[#EFF8EC]"
                  >
                    <Download size={13} />
                    Download
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleClosePreview}
                  className="p-1.5 rounded-full text-[#526057] hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center min-h-[300px] bg-[#F8FAF7]">
              {previewingDoc.isLoading && (
                <div className="text-center py-12">
                  <LoaderCircle size={32} className="animate-spin text-[#108A00] mx-auto mb-2" />
                  <p className="text-xs text-[#526057]">Decrypting and loading private file...</p>
                </div>
              )}

              {previewingDoc.error && (
                <div className="text-center py-12 text-rose-700 text-xs max-w-md">
                  <AlertCircle size={28} className="mx-auto mb-2 text-rose-600" />
                  <p className="font-semibold">{previewingDoc.error}</p>
                </div>
              )}

              {previewingDoc.objectUrl && (
                <div className="w-full flex justify-center">
                  {previewingDoc.doc.content_type?.startsWith('image/') ? (
                    <img
                      src={previewingDoc.objectUrl}
                      alt={previewingDoc.doc.file_name}
                      className="max-h-[70vh] max-w-full rounded-2xl object-contain shadow-md"
                    />
                  ) : previewingDoc.doc.content_type === 'application/pdf' ? (
                    <iframe
                      src={previewingDoc.objectUrl}
                      title={previewingDoc.doc.file_name}
                      className="w-full h-[70vh] rounded-2xl border border-[#DCE5DA] bg-white shadow-xs"
                    />
                  ) : (
                    <div className="text-center py-12 bg-white rounded-2xl border border-[#DCE5DA] p-8 shadow-xs">
                      <FileText size={48} className="text-[#108A00] mx-auto mb-3" />
                      <h4 className="font-bold text-sm text-[#17211B] mb-1">
                        {previewingDoc.doc.file_name}
                      </h4>
                      <p className="text-xs text-[#526057] mb-4">
                        This format ({previewingDoc.doc.content_type}) is best viewed downloaded.
                      </p>
                      <a
                        href={previewingDoc.objectUrl}
                        download={previewingDoc.doc.file_name}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#108A00] text-white text-xs font-semibold hover:bg-[#0B6B00]"
                      >
                        <Download size={14} /> Download Document
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. DOCUMENT REVIEW DECISION MODAL */}
      {reviewingDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/65 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSubmittingDocDecision) setReviewingDoc(null);
          }}
        >
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-[#DCE5DA]">
            <header className="flex items-start justify-between mb-4 pb-3 border-b border-[#E8EEE6]">
              <div>
                <h3 className="text-base font-bold text-[#17211B]">
                  Review Document Decision
                </h3>
                <p className="text-xs text-[#526057] mt-0.5 truncate max-w-xs" title={reviewingDoc.file_name}>
                  {reviewingDoc.file_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewingDoc(null)}
                disabled={isSubmittingDocDecision}
                className="p-1 rounded-lg text-[#526057] hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </header>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#17211B] block mb-2">
                  Select Review Decision:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'approved', label: 'Approve', color: 'border-emerald-500 bg-emerald-50 text-emerald-900' },
                    { id: 'corrections_requested', label: 'Request Changes', color: 'border-amber-500 bg-amber-50 text-amber-900' },
                    { id: 'rejected', label: 'Reject', color: 'border-rose-500 bg-rose-50 text-rose-900' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDocDecisionStatus(opt.id as any)}
                      className={`py-2 px-3 rounded-xl border text-center font-semibold transition-all ${
                        docDecisionStatus === opt.id
                          ? opt.color + ' ring-2 ring-[#108A00]/20'
                          : 'border-[#DCE5DA] bg-[#F8FAF7] text-[#526057] hover:bg-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Requirement reminder if mandatory doc */}
              {['profile_photo', 'cv', 'national_id_front', 'national_id_back'].includes(reviewingDoc.document_type) && docDecisionStatus !== 'approved' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                  <p className="font-semibold text-amber-950">Security Rule:</p>
                  <p className="mt-0.5">
                    This document is required for Verified Talent status. Non-approval automatically sets the candidate's profile to "Corrections Requested" and clears any verified badge.
                  </p>
                </div>
              )}

              {/* Mandatory reason textarea if not approved */}
              {docDecisionStatus !== 'approved' && (
                <div>
                  <label htmlFor="doc-review-reason" className="font-semibold text-[#17211B] block mb-1">
                    Reason for {docDecisionStatus === 'rejected' ? 'Rejection' : 'Requested Changes'} <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="doc-review-reason"
                    rows={3}
                    value={docDecisionReason}
                    onChange={(e) => setDocDecisionReason(e.target.value)}
                    placeholder="Clearly describe what corrections or replacement the candidate needs to upload..."
                    className="w-full p-3 rounded-xl border border-[#DCE5DA] text-xs text-[#17211B] focus:border-[#108A00] focus:outline-none"
                    required
                  />
                  <p className="text-[11px] text-[#526057] mt-1">
                    This note will be recorded in the audit history and displayed to the candidate in their dashboard.
                  </p>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle size={14} className="text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-3 border-t border-[#E8EEE6] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewingDoc(null)}
                  disabled={isSubmittingDocDecision}
                  className="px-4 py-2 rounded-full border border-[#DCE5DA] text-xs font-semibold text-[#17211B] hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleSubmitDocumentReview()}
                  disabled={isSubmittingDocDecision || (docDecisionStatus !== 'approved' && !docDecisionReason.trim())}
                  className="px-5 py-2 rounded-full bg-[#108A00] text-xs font-semibold text-white hover:bg-[#0B6B00] disabled:opacity-50 transition-colors shadow-xs"
                >
                  {isSubmittingDocDecision ? 'Recording Decision...' : 'Save Decision'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. CANDIDATE PROFILE INSPECT & VERIFY MODAL */}
      {inspectingCandidateId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/65 p-3 sm:p-6"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSubmittingCandidateDecision) {
              setInspectingCandidateId(null);
              setCandidateDetail(null);
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEE6] p-4 sm:p-5">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#17211B]">
                  Candidate Verification & Dossier
                </h3>
                <p className="text-xs text-[#526057] mt-0.5">
                  ID: <span className="font-mono">{inspectingCandidateId}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInspectingCandidateId(null);
                  setCandidateDetail(null);
                }}
                className="p-1.5 rounded-full text-[#526057] hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </header>

            <div className="flex-1 overflow-auto p-5 sm:p-6 space-y-6">
              {isLoadingCandidateDetail && (
                <div className="py-16 text-center">
                  <LoaderCircle size={32} className="animate-spin text-[#108A00] mx-auto mb-2" />
                  <p className="text-xs text-[#526057]">Loading full candidate dossier...</p>
                </div>
              )}

              {candidateDetail && (
                <>
                  {/* Candidate Overview Summary */}
                  <div className="bg-[#EFF8EC]/60 rounded-2xl border border-[#DCE5DA] p-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-lg font-bold text-[#17211B]">
                          {(candidateDetail.profile.profile_data?.personal as any)?.full_name || 'Candidate'}
                        </h4>
                        <p className="text-xs text-[#526057] mt-0.5">
                          {(candidateDetail.profile.profile_data?.professional as any)?.primary_occupation || 'Job Seeker'} · CNIC: {(candidateDetail.profile.profile_data?.personal as any)?.national_id || 'Not entered'}
                        </p>
                        <p className="text-xs text-[#526057]">
                          Email: {(candidateDetail.profile.profile_data?.contact as any)?.email || '—'} · Phone: {(candidateDetail.profile.profile_data?.contact as any)?.primary_phone || '—'}
                        </p>
                      </div>

                      <div className="text-left sm:text-right space-y-1">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            candidateDetail.profile.review_status === 'approved'
                              ? 'bg-[#108A00] text-white'
                              : candidateDetail.profile.review_status === 'corrections_requested'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-blue-100 text-blue-900'
                          }`}
                        >
                          {candidateDetail.profile.review_status === 'approved'
                            ? 'Verified Talent'
                            : candidateDetail.profile.review_status.replace(/_/g, ' ')}
                        </span>
                        {candidateDetail.profile.verified_at && (
                          <p className="text-[11px] text-[#24551C]">
                            Verified on {new Date(candidateDetail.profile.verified_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 4 Required Verification Documents Checklist */}
                  <div className="bg-white rounded-2xl border border-[#DCE5DA] p-5 space-y-3">
                    <h5 className="font-bold text-xs uppercase tracking-wider text-[#17211B] flex items-center gap-1.5">
                      <ShieldCheck size={16} className="text-[#108A00]" />
                      Required Profile Verification Documents (4 Mandatory)
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {[
                        { type: 'profile_photo', label: '1. Profile Photo' },
                        { type: 'cv', label: '2. CV / Resume' },
                        { type: 'national_id_front', label: '3. CNIC Front' },
                        { type: 'national_id_back', label: '4. CNIC Back' },
                      ].map((item) => {
                        const doc = candidateDetail.documents.find((d) => d.document_type === item.type);
                        const isApproved = doc?.review_status === 'approved';

                        return (
                          <div
                            key={item.type}
                            className={`p-3 rounded-xl border flex items-center justify-between ${
                              isApproved
                                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                                : doc
                                ? 'bg-amber-50/60 border-amber-200 text-amber-950'
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <p className="font-semibold truncate">{item.label}</p>
                              <p className="text-[11px] truncate text-[#526057]">
                                {doc ? doc.file_name : 'Not yet uploaded'}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {doc && (
                                <button
                                  type="button"
                                  onClick={() => void handlePreviewDocument(doc)}
                                  className="p-1.5 rounded-lg bg-white border border-[#DCE5DA] text-[#17211B] hover:bg-[#EFF8EC]"
                                  title="Preview Document"
                                >
                                  <Eye size={12} />
                                </button>
                              )}
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isApproved
                                    ? 'bg-emerald-600 text-white'
                                    : doc
                                    ? 'bg-amber-200 text-amber-900'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {isApproved ? 'Approved' : doc ? doc.review_status.replace(/_/g, ' ') : 'Missing'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Assigned Agent Relationship */}
                  <div className="bg-white rounded-2xl border border-[#DCE5DA] p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-xs uppercase tracking-wider text-[#17211B] flex items-center gap-1.5">
                        <Users size={16} className="text-[#108A00]" />
                        Assigned Agent Relationship
                      </h5>
                      {candidateDetail.agentLink && (
                        <button
                          type="button"
                          onClick={() => void handleUnlinkCandidateAgent(candidateDetail.profile.user_id)}
                          className="text-[11px] font-semibold text-rose-600 hover:text-rose-800 transition-colors"
                        >
                          Unlink Agent
                        </button>
                      )}
                    </div>
                    {candidateDetail.agentLink ? (
                      <div className="text-xs text-[#17211B] bg-[#F8FAF7] rounded-xl p-3 border border-[#E8EEE6] flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{candidateDetail.agentLink.agent_name}</p>
                          <p className="text-[11px] text-[#526057]">
                            Code: <span className="font-mono font-bold text-[#108A00]">{candidateDetail.agentLink.referral_code || 'N/A'}</span> · Linked: {new Date(candidateDetail.agentLink.linked_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Active Link
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs text-[#526057] bg-slate-50 rounded-xl p-3 border border-slate-200">
                        No career agent linked to this candidate.
                      </div>
                    )}
                  </div>

                  {/* Verification Decision Form */}
                  <div className="bg-[#F8FAF7] rounded-2xl border border-[#DCE5DA] p-5 space-y-4">
                    <h5 className="font-bold text-xs uppercase tracking-wider text-[#17211B]">
                      Administrative Verification Action
                    </h5>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setCandidateDecisionStatus('approved')}
                        className={`flex-1 py-2.5 px-4 rounded-xl border text-xs font-semibold text-center transition-all ${
                          candidateDecisionStatus === 'approved'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white border-[#DCE5DA] text-[#17211B] hover:bg-slate-50'
                        }`}
                      >
                        Award Verified Badge (Approve)
                      </button>

                      <button
                        type="button"
                        onClick={() => setCandidateDecisionStatus('corrections_requested')}
                        className={`flex-1 py-2.5 px-4 rounded-xl border text-xs font-semibold text-center transition-all ${
                          candidateDecisionStatus === 'corrections_requested'
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-white border-[#DCE5DA] text-[#17211B] hover:bg-slate-50'
                        }`}
                      >
                        Request Profile Corrections
                      </button>
                    </div>

                    {candidateDecisionStatus === 'corrections_requested' && (
                      <div>
                        <label htmlFor="candidate-review-reason" className="font-semibold text-xs text-[#17211B] block mb-1">
                          Reason for requesting corrections <span className="text-rose-600">*</span>
                        </label>
                        <textarea
                          id="candidate-review-reason"
                          rows={3}
                          value={candidateDecisionReason}
                          onChange={(e) => setCandidateDecisionReason(e.target.value)}
                          placeholder="Explain what information or documents need to be corrected by the candidate..."
                          className="w-full p-3 rounded-xl border border-[#DCE5DA] text-xs text-[#17211B] focus:border-[#108A00] focus:outline-none bg-white"
                          required
                        />
                      </div>
                    )}

                    {candidateDecisionStatus === 'approved' && (
                      <p className="text-xs text-[#526057]">
                        Awarding Verified Talent confirms that this candidate's required personal profile and all 4 mandatory documents have been inspected and meet AllahDeen Global verification standards.
                      </p>
                    )}

                    {errorMessage && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                        <AlertCircle size={14} className="text-rose-600 shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSubmitCandidateDecision(candidateDetail.profile.user_id)}
                        disabled={
                          isSubmittingCandidateDecision ||
                          (candidateDecisionStatus === 'corrections_requested' && !candidateDecisionReason.trim())
                        }
                        className="px-6 py-2.5 rounded-full bg-[#108A00] text-xs font-semibold text-white hover:bg-[#0B6B00] disabled:opacity-50 transition-colors shadow-xs"
                      >
                        {isSubmittingCandidateDecision ? 'Saving...' : 'Confirm Verification Action'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. ROLE APPLICATION DETAIL & DECISION MODAL */}
      {inspectingRoleRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/65 p-3 sm:p-6"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSubmittingRoleDecision) {
              setInspectingRoleRequest(null);
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEE6] p-4 sm:p-5">
              <div>
                <h3 className="text-base font-bold text-[#17211B]">
                  Role Application Review
                </h3>
                <p className="text-xs text-[#526057] mt-0.5 capitalize">
                  Requested Role: <strong className="text-[#108A00]">{inspectingRoleRequest.role_type.replace(/_/g, ' ')}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingRoleRequest(null)}
                className="p-1.5 rounded-full text-[#526057] hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </header>

            <div className="flex-1 overflow-auto p-5 sm:p-6 space-y-5 text-xs">
              {/* Form Data Fields Grid */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#17211B]">
                  Submitted Application Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.entries(inspectingRoleRequest.form_data).map(([key, value]) => (
                    <div key={key} className="p-3 rounded-xl bg-[#F8FAF7] border border-[#E8EEE6]">
                      <span className="text-[10px] uppercase font-semibold text-[#526057] block tracking-wider">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <p className="font-medium text-[#17211B] mt-0.5 break-words">
                        {value || '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agent Tier Configuration */}
              {inspectingRoleRequest.role_type === 'agent' && (
                <div className="p-4 rounded-2xl bg-[#EFF8EC]/60 border border-[#DCE5DA] space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#17211B] flex items-center gap-1.5">
                    <Award size={15} className="text-[#108A00]" />
                    Agent Tier Assignment (Admin Configured)
                  </h4>
                  <p className="text-[11px] text-[#526057]">
                    Per system rules, agent tiers are strictly Admin-configured. Assign or update this agent's operational tier name and optional notes.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-semibold text-[#526057] block mb-1">Tier Name (e.g. Standard, Silver, Gold)</label>
                      <input
                        type="text"
                        value={agentTierInput}
                        onChange={(e) => setAgentTierInput(e.target.value)}
                        placeholder="e.g. Gold"
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DCE5DA] bg-white text-xs text-[#17211B] focus:outline-none focus:border-[#108A00]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-[#526057] block mb-1">Administrative Notes (Optional)</label>
                      <input
                        type="text"
                        value={agentTierNotes}
                        onChange={(e) => setAgentTierNotes(e.target.value)}
                        placeholder="e.g. Approved for Middle East placement"
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DCE5DA] bg-white text-xs text-[#17211B] focus:outline-none focus:border-[#108A00]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      disabled={isSavingTier || !agentTierInput.trim()}
                      onClick={() => void handleSaveAgentTier(inspectingRoleRequest.applicant_id)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#108A00] hover:bg-[#0B6B00] text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                    >
                      {isSavingTier ? 'Saving Tier...' : 'Save Agent Tier'}
                    </button>
                  </div>
                </div>
              )}

              {/* Requirement status notice */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 space-y-1">
                <p className="font-semibold text-xs flex items-center gap-1.5 text-amber-900">
                  <AlertCircle size={14} />
                  Role-Specific Document Checklists:
                </p>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  Platform requirement: Document requirements for this role are currently awaiting administrative configuration. No unconfirmed checklists are invented or enforced for this workflow.
                </p>
              </div>

              {/* Decision Section */}
              <div className="p-5 rounded-2xl bg-[#F8FAF7] border border-[#DCE5DA] space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#17211B]">
                  Administrative Decision
                </h4>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'approved', label: 'Approve Role', color: 'border-emerald-500 bg-emerald-50 text-emerald-950' },
                    { id: 'resubmission_required', label: 'Request Changes', color: 'border-amber-500 bg-amber-50 text-amber-950' },
                    { id: 'rejected', label: 'Reject', color: 'border-rose-500 bg-rose-50 text-rose-950' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRoleDecisionStatus(opt.id as any)}
                      className={`py-2 px-3 rounded-xl border text-center font-semibold transition-all ${
                        roleDecisionStatus === opt.id
                          ? opt.color + ' ring-2 ring-[#108A00]/20'
                          : 'border-[#DCE5DA] bg-white text-[#526057] hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {roleDecisionStatus === 'approved' && (
                  <p className="text-[11px] text-[#24551C] bg-[#EFF8EC] p-3 rounded-xl border border-[#DCE5DA]">
                    <strong>Isolated Grant:</strong> Approving this application grants only the requested role ({inspectingRoleRequest.role_type}) in <code className="font-mono text-[10px]">additional_role_grants</code>. It does not confer admin rights or affect the candidate's Job Seeker privileges.
                  </p>
                )}

                {['rejected', 'resubmission_required'].includes(roleDecisionStatus) && (
                  <div>
                    <label htmlFor="role-review-reason" className="font-semibold text-xs text-[#17211B] block mb-1">
                      Reason for Decision <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      id="role-review-reason"
                      rows={3}
                      value={roleDecisionReason}
                      onChange={(e) => setRoleDecisionReason(e.target.value)}
                      placeholder="Specify the reason for this decision (required)..."
                      className="w-full p-3 rounded-xl border border-[#DCE5DA] bg-white text-xs text-[#17211B] focus:border-[#108A00] focus:outline-none"
                      required
                    />
                  </div>
                )}

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                    <AlertCircle size={14} className="text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setInspectingRoleRequest(null)}
                    disabled={isSubmittingRoleDecision}
                    className="px-4 py-2 rounded-full border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSubmitRoleDecision()}
                    disabled={
                      isSubmittingRoleDecision ||
                      (['rejected', 'resubmission_required'].includes(roleDecisionStatus) && !roleDecisionReason.trim())
                    }
                    className="px-5 py-2 rounded-full bg-[#108A00] text-xs font-semibold text-white hover:bg-[#0B6B00] disabled:opacity-50 transition-colors shadow-xs"
                  >
                    {isSubmittingRoleDecision ? 'Submitting...' : 'Record Decision'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
