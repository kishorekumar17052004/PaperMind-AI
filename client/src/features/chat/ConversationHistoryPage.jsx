import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, FileText, Trash2, ArrowRight, Filter, ExternalLink } from 'lucide-react';
import { api } from '../../services/api.js';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Modal } from '../../components/common/Modal.jsx';

export function ConversationHistoryPage() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaperFilter, setSelectedPaperFilter] = useState('all');
  const [chatToDelete, setChatToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const fetchConversations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.chat.list({ limit: 100 });
      setConversations(res.conversations || []);
    } catch (err) {
      setError(err.message || 'Failed to load conversations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleDelete = async () => {
    if (!chatToDelete) return;
    setDeleting(true);
    try {
      await api.chat.delete(chatToDelete.id);
      setChatToDelete(null);
      fetchConversations();
    } catch (err) {
      setError(err.message || 'Failed to delete chat.');
    } finally {
      setDeleting(false);
    }
  };

  // Group conversations by research paper
  const groupedByPaper = conversations.reduce((acc, chat) => {
    const docKey = chat.documentId || 'unlinked';
    const docTitle = chat.documentTitle || 'General / Unlinked Conversations';
    if (!acc[docKey]) {
      acc[docKey] = {
        documentId: chat.documentId,
        documentTitle: docTitle,
        threads: [],
      };
    }
    acc[docKey].threads.push(chat);
    return acc;
  }, {});

  // Extract list of unique papers for the dropdown filter
  const uniquePapers = Object.values(groupedByPaper).map((g) => ({
    id: g.documentId || 'unlinked',
    title: g.documentTitle,
  }));

  const filteredGroups = Object.values(groupedByPaper).filter((group) => {
    if (selectedPaperFilter === 'all') return true;
    return (group.documentId || 'unlinked') === selectedPaperFilter;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textColor tracking-tight">
            Research Paper Conversations
          </h1>
          <p className="text-sm text-mutedText mt-0.5">
            Each research paper maintains its own dedicated conversation history and threads.
          </p>
        </div>

        {/* Paper Filter Dropdown */}
        {uniquePapers.length > 1 && (
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-mutedText shrink-0" />
            <select
              value={selectedPaperFilter}
              onChange={(e) => setSelectedPaperFilter(e.target.value)}
              className="bg-surface text-xs font-semibold text-textColor border border-borderColor rounded-sm px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-700"
            >
              <option value="all">All Research Papers ({conversations.length} threads)</option>
              {uniquePapers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-statusDanger">
          {error}
        </div>
      )}

      {loading ? (
        <Card className="p-12 text-center text-sm text-mutedText">Loading conversations...</Card>
      ) : conversations.length === 0 ? (
        <Card className="p-12 text-center">
          <MessageSquare className="h-10 w-10 text-mutedText mx-auto mb-2 opacity-50" />
          <p className="text-sm font-semibold text-textColor">No conversations recorded yet</p>
          <p className="text-xs text-mutedText mt-1">
            Open any paper in your library to start asking questions. Each paper will track its own conversation threads here.
          </p>
          <div className="mt-4">
            <Link to="/library">
              <Button size="sm">Go to Library</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {filteredGroups.map((group) => (
            <Card key={group.documentId || 'unlinked'} className="overflow-hidden shadow-card">
              {/* Paper Group Header */}
              <div className="p-4 sm:p-5 bg-brand-50/50 border-b border-borderColor flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-sm bg-brand-700 text-white flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-textColor truncate">
                      {group.documentTitle}
                    </h2>
                    <p className="text-[11px] text-mutedText mt-0.5">
                      {group.threads.length} {group.threads.length === 1 ? 'conversation thread' : 'conversation threads'}
                    </p>
                  </div>
                </div>

                {group.documentId && group.documentId !== 'unlinked' && (
                  <Link to={`/workspace/${group.documentId}`}>
                    <Button variant="outline" size="sm" className="gap-1.5 shrink-0 text-xs">
                      <span>Open Workspace</span>
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </Link>
                )}
              </div>

              {/* Thread list for this paper */}
              <div className="divide-y divide-borderColor/60">
                {group.threads.map((chat) => (
                  <div
                    key={chat.id}
                    className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-black/[0.01] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        to={chat.documentId ? `/workspace/${chat.documentId}?thread=${chat.id}` : '#'}
                        className="text-sm font-semibold text-textColor hover:text-brand-700 block truncate"
                      >
                        {chat.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1 text-xs text-mutedText">
                        <Clock className="h-3 w-3" />
                        <span>Last message {new Date(chat.lastMessageAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {chat.documentId && (
                        <Link to={`/workspace/${chat.documentId}?thread=${chat.id}`}>
                          <Button size="sm" variant="outline" className="gap-1 text-xs">
                            Resume <ArrowRight className="h-3 w-3" />
                          </Button>
                        </Link>
                      )}
                      <button
                        onClick={() => setChatToDelete(chat)}
                        className="p-1.5 rounded-sm text-mutedText hover:text-statusDanger hover:bg-red-50 transition-colors"
                        title="Delete conversation thread"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!chatToDelete}
        onClose={() => setChatToDelete(null)}
        title="Confirm Conversation Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-textColor">
            Are you sure you want to delete <span className="font-semibold">"{chatToDelete?.title}"</span>?
          </p>
          <p className="text-xs text-mutedText">
            This will permanently remove this discussion thread and all associated messages. Other threads for this paper will not be affected.
          </p>
          <div className="flex items-center justify-end gap-3 pt-3">
            <Button variant="ghost" onClick={() => setChatToDelete(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              Delete Thread
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
