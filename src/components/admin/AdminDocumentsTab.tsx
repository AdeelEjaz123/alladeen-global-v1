import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Eye,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { AdminDocument } from './adminTypes';

const REQUIRED_DOC_TYPES = new Set([
  'profile_photo',
  'cv',
  'national_id_front',
  'national_id_back',
]);

const DOC_TYPE_LABELS: Record<string, string> = {
  profile_photo: 'Profile Photo',
  cv: 'CV / Resume',
  national_id_front: 'CNIC / National ID (Front)',
  national_id_back: 'CNIC / National ID (Back)',
  police_certificate: 'Police Character Certificate',
  family_registration_certificate: 'Family Registration (FRC)',
  medical_certificate: 'Medical Certificate',
  passport: 'Passport Copy',
  education_certificate: 'Education Certificate',
  experience_certificate: 'Experience Certificate',
  professional_certificate: 'Professional Certificate',
  driving_licence: 'Driving Licence',
};

function formatFileSize(size: number | string): string {
  const bytes = Number(size);
  if (!bytes || isNaN(bytes)) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type AdminDocumentsTabProps = {
  documents: AdminDocument[];
  isLoading: boolean;
  onPreviewDocument: (document: AdminDocument) => void;
  onOpenReviewModal: (document: AdminDocument) => void;
  onRefresh: () => void;
};

export default function AdminDocumentsTab({
  documents,
  isLoading,
  onPreviewDocument,
  onOpenReviewModal,
  onRefresh: _onRefresh,
}: AdminDocumentsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      if (statusFilter !== 'all' && doc.review_status !== statusFilter) return false;
      if (typeFilter !== 'all' && doc.document_type !== typeFilter) return false;
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchesName = doc.candidate_name?.toLowerCase().includes(query);
        const matchesEmail = doc.candidate_email?.toLowerCase().includes(query);
        const matchesFileName = doc.file_name?.toLowerCase().includes(query);
        const matchesUserId = doc.user_id?.toLowerCase().includes(query);
        const matchesType = (DOC_TYPE_LABELS[doc.document_type] ?? doc.document_type).toLowerCase().includes(query);
        return matchesName || matchesEmail || matchesFileName || matchesUserId || matchesType;
      }
      return true;
    });
  }, [documents, statusFilter, typeFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / itemsPerPage));
  const paginatedDocuments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredDocuments.slice(start, start + itemsPerPage);
  }, [filteredDocuments, currentPage]);

  const handleStatusChange = (status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleTypeChange = (type: string) => {
    setTypeFilter(type);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl border border-[#DCE5DA] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526057]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by candidate name, email, filename, or candidate ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] text-sm text-[#17211B] placeholder:text-[#526057] focus:outline-none focus:border-[#108A00] focus:bg-white transition-colors"
            />
          </div>

          {/* Type filter */}
          <div className="sm:w-64">
            <select
              value={typeFilter}
              onChange={(e) => handleTypeChange(e.target.value)}
              aria-label="Filter documents by type"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] text-sm text-[#17211B] focus:outline-none focus:border-[#108A00] focus:bg-white transition-colors"
            >
              <option value="all">All Document Types</option>
              <option value="profile_photo">Profile Photo (Required)</option>
              <option value="cv">CV / Resume (Required)</option>
              <option value="national_id_front">CNIC Front (Required)</option>
              <option value="national_id_back">CNIC Back (Required)</option>
              <option value="passport">Passport Copy</option>
              <option value="education_certificate">Education Certificate</option>
              <option value="experience_certificate">Experience Certificate</option>
              <option value="professional_certificate">Professional Certificate</option>
              <option value="driving_licence">Driving Licence</option>
            </select>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E8EEE6] text-xs">
          <span className="text-[#526057] font-medium mr-1 flex items-center gap-1">
            <Filter size={13} /> Filter Status:
          </span>
          {[
            { id: 'all', label: 'All Documents', count: documents.length },
            { id: 'pending_review', label: 'Pending Review', count: documents.filter((d) => d.review_status === 'pending_review').length },
            { id: 'corrections_requested', label: 'Corrections Requested', count: documents.filter((d) => d.review_status === 'corrections_requested').length },
            { id: 'approved', label: 'Approved', count: documents.filter((d) => d.review_status === 'approved').length },
            { id: 'rejected', label: 'Rejected', count: documents.filter((d) => d.review_status === 'rejected').length },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => handleStatusChange(pill.id)}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors ${
                statusFilter === pill.id
                  ? 'bg-[#108A00] text-white shadow-xs'
                  : 'bg-slate-100 text-[#526057] hover:bg-slate-200'
              }`}
            >
              {pill.label} ({pill.count})
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="py-16 text-center">
          <LoaderCircle size={32} className="animate-spin text-[#108A00] mx-auto mb-3" />
          <p className="text-sm text-[#526057]">Loading document queue...</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && paginatedDocuments.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#DCE5DA] p-12 text-center">
          <FileText size={42} className="text-[#526057] mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-[#17211B] mb-1">No documents found</h3>
          <p className="text-xs text-[#526057] max-w-sm mx-auto mb-4">
            {search || statusFilter !== 'all' || typeFilter !== 'all'
              ? 'No candidate documents match your active search or filters. Try adjusting your criteria.'
              : 'There are currently no documents in this queue.'}
          </p>
          {(search || statusFilter !== 'all' || typeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setTypeFilter('all');
              }}
              className="text-xs font-semibold text-[#108A00] hover:text-[#0B6B00]"
            >
              Reset all filters
            </button>
          )}
        </div>
      )}

      {/* Documents List */}
      {!isLoading && paginatedDocuments.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#526057] px-1">
            <span>
              Showing {filteredDocuments.length} document{filteredDocuments.length === 1 ? '' : 's'}
            </span>
            <span>
              Page {currentPage} of {totalPages}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedDocuments.map((doc) => {
              const isRequired = REQUIRED_DOC_TYPES.has(doc.document_type);
              const isImage = doc.content_type?.startsWith('image/');
              const isApproved = doc.review_status === 'approved';
              const isCorrections = doc.review_status === 'corrections_requested';
              const isRejected = doc.review_status === 'rejected';

              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-2xl border border-[#DCE5DA] p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    {/* Header: Document Type Badge & Status Pill */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="font-semibold text-xs text-[#17211B] truncate">
                          {DOC_TYPE_LABELS[doc.document_type] ?? doc.document_type}
                        </span>
                        {isRequired && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#108A00] bg-[#EFF8EC] px-2 py-0.5 rounded-full w-max">
                            <ShieldCheck size={11} />
                            Required for Verification
                          </span>
                        )}
                      </div>

                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                          isApproved
                            ? 'bg-[#EFF8EC] text-[#24551C]'
                            : isCorrections
                            ? 'bg-amber-100 text-amber-900'
                            : isRejected
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isApproved
                          ? 'Approved'
                          : isCorrections
                          ? 'Changes Requested'
                          : isRejected
                          ? 'Rejected'
                          : 'Pending Review'}
                      </span>
                    </div>

                    {/* File metadata */}
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAF7] border border-[#E8EEE6] mb-3">
                      <div className="p-2 rounded-lg bg-white border border-[#DCE5DA] text-[#526057] shrink-0">
                        {isImage ? <ImageIcon size={18} /> : <FileText size={18} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#17211B] truncate" title={doc.file_name}>
                          {doc.file_name}
                        </p>
                        <p className="text-[11px] text-[#526057] mt-0.5">
                          {formatFileSize(doc.file_size)} · {doc.content_type.split('/')[1]?.toUpperCase() ?? 'FILE'}
                        </p>
                      </div>
                    </div>

                    {/* Candidate Identity */}
                    <div className="text-xs mb-3 space-y-0.5">
                      <p className="font-medium text-[#17211B] truncate">
                        Candidate: {doc.candidate_name || 'Unnamed'}
                      </p>
                      {doc.candidate_email && (
                        <p className="text-[11px] text-[#526057] truncate">
                          {doc.candidate_email}
                        </p>
                      )}
                    </div>

                    {/* Existing Review Note if any */}
                    {doc.review_note && (
                      <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-950 text-xs mb-3">
                        <p className="font-semibold text-[10px] text-amber-800 uppercase tracking-wider mb-0.5">
                          Review Note:
                        </p>
                        <p className="text-xs leading-relaxed">{doc.review_note}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-3 border-t border-[#E8EEE6] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewDocument(doc)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#DCE5DA] bg-white text-xs font-semibold text-[#17211B] hover:bg-[#EFF8EC] hover:border-[#108A00] transition-colors"
                    >
                      <Eye size={13} />
                      Preview
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenReviewModal(doc)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#108A00] text-xs font-semibold text-white hover:bg-[#0B6B00] transition-colors shadow-xs"
                    >
                      {isApproved ? 'Update Review' : 'Review Doc'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-xl border border-[#DCE5DA] bg-white text-[#17211B] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFF8EC] transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-medium text-[#17211B]">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-xl border border-[#DCE5DA] bg-white text-[#17211B] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFF8EC] transition-colors"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
