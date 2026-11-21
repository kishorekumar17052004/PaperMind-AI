import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search, Plus, Trash2, RefreshCw, MessageSquare, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { UploadDropzone } from './UploadDropzone.jsx';

export function LibraryPage() {
  const [documents, setDocuments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [docToDelete, setDocToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const fetchDocuments = async (page = 1) => {
    setLoading(true);
    setActionError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const res = await api.documents.list(params);
      setDocuments(res.documents || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setActionError(err.message || 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleRetry = async (docId) => {
    try {
      await api.documents.retry(docId);
      fetchDocuments(pagination.page);
    } catch (err) {
      setActionError(err.message || 'Retry failed.');
    }
  };

  const handleDelete = async () => {
    if (!docToDelete) return;
    setDeleting(true);
    try {
      await api.documents.delete(docToDelete.id);
      setDocToDelete(null);
      fetchDocuments(pagination.page);
    } catch (err) {
      setActionError(err.message || 'Failed to delete document.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textColor tracking-tight">Research Library</h1>
          <p className="text-sm text-mutedText mt-0.5">
            Manage your uploaded papers, inspect extraction states, and delete old research.
          </p>
        </div>
        <Button onClick={() => setIsUploadOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Upload Paper
        </Button>
      </div>

      {actionError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-statusDanger flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-mutedText" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search papers by title..."
            className="w-full pl-10 pr-4 py-2 bg-surface text-sm text-textColor rounded-sm border border-borderColor focus:outline-none focus:ring-2 focus:ring-brand-700/20 focus:border-brand-700"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter documents by status"
          className="w-full sm:w-auto px-3.5 py-2 bg-surface text-sm text-textColor rounded-sm border border-borderColor focus:outline-none focus:ring-2 focus:ring-brand-700/20"
        >
          <option value="">All Statuses</option>
          <option value="ready">Ready to Chat</option>
          <option value="processing">Processing</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Documents Table / Card List */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-mutedText">Loading papers...</div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="h-10 w-10 text-mutedText mx-auto mb-2 opacity-50" />
            <p className="text-sm font-semibold text-textColor">No documents found</p>
            <p className="text-xs text-mutedText mt-1">
              {search || statusFilter ? 'Try clearing your filters' : 'Upload your first paper to get started'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-borderColor">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-black/[0.01] transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="h-10 w-10 rounded-sm bg-brand-100/70 text-brand-800 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <Link
                      to={doc.status === 'ready' ? `/workspace/${doc.id}` : '#'}
                      className={`text-sm font-semibold text-textColor block ${
                        doc.status === 'ready' ? 'hover:text-brand-700' : ''
                      }`}
                    >
                      {doc.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-mutedText">
                      <span>{doc.originalFilename}</span>
                      <span>•</span>
                      <span>{(doc.sizeBytes / (1024 * 1024)).toFixed(2)} MB</span>
                      <span>•</span>
                      <span>{doc.pageCount ? `${doc.pageCount} pages` : 'Pending pages'}</span>
                      <span>•</span>
                      <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </div>

                    {doc.processingErrorMessage && (
                      <p className="mt-1 text-xs text-statusDanger">
                        Error: {doc.processingErrorMessage}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <Badge status={doc.status} />

                  {doc.status === 'ready' && (
                    <Link to={`/workspace/${doc.id}`}>
                      <Button size="sm" variant="outline" className="gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5" />
                        Chat
                      </Button>
                    </Link>
                  )}

                  {doc.status === 'failed' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRetry(doc.id)}
                      className="gap-1.5"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry
                    </Button>
                  )}

                  <button
                    onClick={() => setDocToDelete(doc)}
                    title="Delete paper"
                    className="p-1.5 rounded-sm text-mutedText hover:text-statusDanger hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination controls */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-borderColor flex items-center justify-between text-xs text-mutedText bg-brand-50/20">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchDocuments(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchDocuments(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Upload Academic Paper (PDF)"
      >
        <UploadDropzone
          onUploadSuccess={() => {
            setIsUploadOpen(false);
            fetchDocuments(1);
          }}
          onCancel={() => setIsUploadOpen(false)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!docToDelete}
        onClose={() => setDocToDelete(null)}
        title="Confirm Document Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-textColor">
            Are you sure you want to delete <span className="font-semibold">"{docToDelete?.title}"</span>?
          </p>
          <p className="text-xs text-mutedText">
            This will permanently remove the source PDF, extracted chunks, vector embeddings, and all associated conversations. This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3 pt-3">
            <Button variant="ghost" onClick={() => setDocToDelete(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              Delete Paper
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
