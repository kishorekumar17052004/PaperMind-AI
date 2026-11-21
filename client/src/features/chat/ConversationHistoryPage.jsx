import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, FileText, Trash2, ArrowRight } from 'lucide-react';
import { api } from '../../services/api.js';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Modal } from '../../components/common/Modal.jsx';

export function ConversationHistoryPage() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatToDelete, setChatToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const fetchConversations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.chat.list({ limit: 50 });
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-textColor tracking-tight">Conversation History</h1>
        <p className="text-sm text-mutedText mt-0.5">
          Review past Q&A dialogues and audit previous answers across your papers.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-statusDanger">
          {error}
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-mutedText">Loading conversations...</div>
        ) : conversations.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="h-10 w-10 text-mutedText mx-auto mb-2 opacity-50" />
            <p className="text-sm font-semibold text-textColor">No conversations recorded</p>
            <p className="text-xs text-mutedText mt-1">
              Open a research paper from your library to ask questions and see them recorded here.
            </p>
            <div className="mt-4">
              <Link to="/library">
                <Button size="sm">Go to Library</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-borderColor">
            {conversations.map((chat) => (
              <div
                key={chat.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-black/[0.01] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    to={chat.documentId ? `/workspace/${chat.documentId}` : '#'}
                    className="text-sm font-semibold text-textColor hover:text-brand-700 block truncate"
                  >
                    {chat.title}
                  </Link>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-mutedText">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(chat.lastMessageAt).toLocaleDateString()}
                    </span>
                    {chat.documentId ? (
                      <span className="flex items-center gap-1 text-brand-700 font-medium">
                        <FileText className="h-3.5 w-3.5" />
                        Paper Linked
                      </span>
                    ) : (
                      <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-xs text-[10px]">
                        Paper Unlinked
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {chat.documentId && (
                    <Link to={`/workspace/${chat.documentId}`}>
                      <Button size="sm" variant="outline" className="gap-1">
                        Resume <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  )}
                  <button
                    onClick={() => setChatToDelete(chat)}
                    className="p-1.5 rounded-sm text-mutedText hover:text-statusDanger hover:bg-red-50 transition-colors"
                    title="Delete conversation"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        isOpen={!!chatToDelete}
        onClose={() => setChatToDelete(null)}
        title="Confirm Conversation Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-textColor">
            Are you sure you want to delete this conversation?
          </p>
          <p className="text-xs text-mutedText">
            This will permanently delete all messages and citations recorded in this chat thread.
          </p>
          <div className="flex items-center justify-end gap-3 pt-3">
            <Button variant="ghost" onClick={() => setChatToDelete(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              Delete Chat
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
