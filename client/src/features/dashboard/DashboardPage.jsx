import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, MessageSquare, Plus, CheckCircle, Clock, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../services/api.js';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { UploadDropzone } from '../documents/UploadDropzone.jsx';

export function DashboardPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [docsRes, chatsRes] = await Promise.all([
        api.documents.list({ limit: 5 }),
        api.chat.list({ limit: 5 }),
      ]);
      setDocuments(docsRes.documents || []);
      setConversations(chatsRes.conversations || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalPapers = documents.length;
  const readyPapers = documents.filter((d) => d.status === 'ready').length;
  const processingPapers = documents.filter((d) => d.status === 'processing' || d.status === 'uploaded').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome header & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-textColor tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Researcher'}
          </h1>
          <p className="mt-1 text-sm text-mutedText">
            Explore your papers, ask grounded questions, or inspect citations.
          </p>
        </div>
        <Button onClick={() => setIsUploadOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Upload Research Paper
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-sm bg-brand-50 text-brand-700 flex items-center justify-center">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-mutedText uppercase tracking-wider">Total Papers</p>
            <p className="text-2xl font-bold text-textColor mt-0.5">{totalPapers}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-sm bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-mutedText uppercase tracking-wider">Ready to Chat</p>
            <p className="text-2xl font-bold text-textColor mt-0.5">{readyPapers}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-sm bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-mutedText uppercase tracking-wider">Processing</p>
            <p className="text-2xl font-bold text-textColor mt-0.5">{processingPapers}</p>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Papers */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-textColor">Recent Research Papers</h2>
            <Link to="/library" className="text-xs font-semibold text-brand-700 hover:text-brand-500 flex items-center gap-1">
              View all papers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <Card className="p-8 text-center text-sm text-mutedText">Loading library...</Card>
          ) : documents.length === 0 ? (
            <Card className="p-10 text-center">
              <div className="h-12 w-12 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-3">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-textColor">No papers uploaded yet</h3>
              <p className="mt-1 text-xs text-mutedText max-w-sm mx-auto">
                Upload your first scientific paper to start extracting page-aware text, generating summaries, and asking cited questions.
              </p>
              <div className="mt-5">
                <Button onClick={() => setIsUploadOpen(true)} size="sm">
                  Upload Your First Paper
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <Card key={doc.id} className="p-4 flex items-center justify-between hover:border-brand-500/50 transition-colors">
                  <div className="flex items-center gap-3.5 min-w-0 pr-4">
                    <div className="h-10 w-10 rounded-sm bg-brand-100/70 text-brand-800 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <Link
                        to={doc.status === 'ready' ? `/workspace/${doc.id}` : '#'}
                        className={`text-sm font-semibold truncate block ${
                          doc.status === 'ready' ? 'text-textColor hover:text-brand-700' : 'text-textColor'
                        }`}
                      >
                        {doc.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1 text-xs text-mutedText">
                        <span>{doc.pageCount ? `${doc.pageCount} pages` : 'Analyzing pages'}</span>
                        <span>•</span>
                        <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge status={doc.status} />
                    {doc.status === 'ready' && (
                      <Link to={`/workspace/${doc.id}`}>
                        <Button variant="outline" size="sm">
                          Open Chat
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Conversations */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-textColor">Recent Questions</h2>
            <Link to="/history" className="text-xs font-semibold text-brand-700 hover:text-brand-500 flex items-center gap-1">
              All chats <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <Card className="p-8 text-center text-sm text-mutedText">Loading chats...</Card>
          ) : conversations.length === 0 ? (
            <Card className="p-6 text-center text-xs text-mutedText">
              No conversations yet. Open a ready paper to start asking questions.
            </Card>
          ) : (
            <div className="space-y-2.5">
              {conversations.map((chat) => (
                <Card key={chat.id} className="p-3.5 hover:border-brand-500/50 transition-colors">
                  <Link to={`/history/${chat.id}`} className="block">
                    <p className="text-xs font-semibold text-textColor line-clamp-2 hover:text-brand-700">
                      {chat.title}
                    </p>
                    <p className="text-[11px] text-mutedText mt-1.5 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(chat.lastMessageAt).toLocaleDateString()}
                    </p>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Upload Academic Paper (PDF)"
      >
        <UploadDropzone
          onUploadSuccess={(doc) => {
            setIsUploadOpen(false);
            fetchDashboardData();
          }}
          onCancel={() => setIsUploadOpen(false)}
        />
      </Modal>
    </div>
  );
}
