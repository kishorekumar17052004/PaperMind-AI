import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  FileText,
  Send,
  Sparkles,
  BookOpen,
  ArrowLeft,
  MessageSquare,
  Plus,
  RotateCcw,
  Clock,
  Trash2,
  Info,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { ChatMessage } from './ChatMessage.jsx';
import { CitationCard } from './CitationCard.jsx';
import { SummaryView } from './SummaryView.jsx';

export function ResearchWorkspace() {
  const { documentId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const threadParam = searchParams.get('thread');

  const [document, setDocument] = useState(null);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(threadParam || null);
  const [threads, setThreads] = useState([]);
  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [activeSideTab, setActiveSideTab] = useState('citations'); // 'citations' | 'summary' | 'threads'
  const [activeCitations, setActiveCitations] = useState([]);
  const [selectedCitation, setSelectedCitation] = useState(null);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchPaperThreads = async () => {
    try {
      const res = await api.chat.list({ documentId, limit: 50 });
      setThreads(res.conversations || []);
      return res.conversations || [];
    } catch (e) {
      console.warn('Failed to fetch paper threads:', e);
      return [];
    }
  };

  const loadThreadMessages = async (targetThreadId) => {
    try {
      const detailRes = await api.chat.getById(targetThreadId);
      setMessages(detailRes.messages || []);
      if (detailRes.messages?.length > 0) {
        const lastAssistantMsg = [...detailRes.messages].reverse().find((m) => m.role === 'assistant');
        if (lastAssistantMsg?.citations) {
          setActiveCitations(lastAssistantMsg.citations);
          setSelectedCitation(lastAssistantMsg.citations[0] || null);
        }
      } else {
        setActiveCitations([]);
        setSelectedCitation(null);
      }
    } catch (err) {
      console.warn('Failed to load thread messages:', err.message);
    }
  };

  useEffect(() => {
    async function loadWorkspace() {
      setLoadingDoc(true);
      setError('');
      try {
        const docRes = await api.documents.getById(documentId);
        setDocument(docRes.document);

        const paperThreads = await fetchPaperThreads();

        if (threadParam) {
          setConversationId(threadParam);
          await loadThreadMessages(threadParam);
        } else if (paperThreads.length > 0) {
          const latest = paperThreads[0];
          setConversationId(latest.id);
          await loadThreadMessages(latest.id);
        }
      } catch (err) {
        setError(err.message || 'Failed to load workspace.');
      } finally {
        setLoadingDoc(false);
      }
    }

    loadWorkspace();
  }, [documentId, threadParam]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, submitting]);

  const switchThread = async (targetThreadId) => {
    setConversationId(targetThreadId);
    setSearchParams({ thread: targetThreadId });
    await loadThreadMessages(targetThreadId);
    setActiveSideTab('citations');
  };

  const handleNewThread = () => {
    setConversationId(null);
    setMessages([]);
    setActiveCitations([]);
    setSelectedCitation(null);
    setSearchParams({});
    setActiveSideTab('citations');
  };

  const handleDeleteThread = async (e, threadIdToDelete) => {
    e.stopPropagation();
    try {
      await api.chat.delete(threadIdToDelete);
      const updated = await fetchPaperThreads();
      if (conversationId === threadIdToDelete) {
        if (updated.length > 0) {
          await switchThread(updated[0].id);
        } else {
          handleNewThread();
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to delete thread.');
    }
  };

  const executeQuestion = async (qText) => {
    if (!qText || !qText.trim() || submitting) return;

    const q = qText.trim();
    setQuestion('');
    setError('');

    // Optimistically append user message
    const tempUserMsg = {
      role: 'user',
      content: q,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSubmitting(true);

    try {
      const res = await api.chat.ask({
        documentId,
        conversationId,
        question: q,
      });

      if (!conversationId && res.conversationId) {
        setConversationId(res.conversationId);
        setSearchParams({ thread: res.conversationId });
      }

      setMessages((prev) => [...prev, res.message]);
      if (res.citations && res.citations.length > 0) {
        setActiveCitations(res.citations);
        setSelectedCitation(res.citations[0]);
        setActiveSideTab('citations');
      }

      // Refresh threads list
      fetchPaperThreads();
    } catch (err) {
      setError(err.message || 'Failed to get answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAskQuestion = (e) => {
    e.preventDefault();
    executeQuestion(question);
  };

  const handleQuickAsk = (promptText) => {
    executeQuestion(promptText);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAskQuestion(e);
    }
  };

  if (loadingDoc) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-brand-700 border-t-transparent" />
          <p className="text-xs text-mutedText font-medium">Opening research workspace...</p>
        </div>
      </div>
    );
  }

  if (error && !document) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center space-y-4">
        <div className="p-4 bg-red-50 border border-red-200 text-statusDanger rounded-md text-sm">
          {error}
        </div>
        <Link to="/library">
          <Button variant="outline">Back to Library</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-background overflow-hidden">
      {/* Top Workspace Header */}
      <div className="h-16 border-b border-borderColor bg-surface px-4 sm:px-8 lg:px-10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3.5 min-w-0">
          <Link
            to="/library"
            className="p-1 rounded-sm text-mutedText hover:text-textColor hover:bg-black/5"
            title="Back to Library"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-textColor truncate max-w-xs sm:max-w-md lg:max-w-xl">
              {document?.title}
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-mutedText">
              <span>{document?.pageCount ? `${document.pageCount} pages` : 'Analyzing'}</span>
              <span>•</span>
              <Badge status={document?.status} />
              {threads.length > 0 && (
                <>
                  <span>•</span>
                  <span className="text-brand-700 font-semibold">{threads.length} threads</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Side Panel Tabs & New Thread Action */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNewThread}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-sm border border-brand-200 transition-colors"
            title="Start a fresh question thread for this paper"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Thread</span>
          </button>

          <div className="flex items-center gap-1 bg-brand-50/80 p-1 rounded-sm border border-borderColor/60">
            <button
              type="button"
              onClick={() => setActiveSideTab('citations')}
              className={`px-3 py-1 rounded-xs text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeSideTab === 'citations'
                  ? 'bg-surface text-brand-700 shadow-xs'
                  : 'text-mutedText hover:text-textColor'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Citations</span>
              {activeCitations.length > 0 && (
                <span className="h-4 px-1 rounded-full bg-brand-100 text-brand-800 text-[10px]">
                  {activeCitations.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveSideTab('summary')}
              className={`px-3 py-1 rounded-xs text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeSideTab === 'summary'
                  ? 'bg-surface text-brand-700 shadow-xs'
                  : 'text-mutedText hover:text-textColor'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Summary</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSideTab('threads')}
              className={`px-3 py-1 rounded-xs text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeSideTab === 'threads'
                  ? 'bg-surface text-brand-700 shadow-xs'
                  : 'text-mutedText hover:text-textColor'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Threads</span>
              {threads.length > 0 && (
                <span className="h-4 px-1 rounded-full bg-brand-100 text-brand-800 text-[10px]">
                  {threads.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Chat Stream and Composer */}
        <div className="flex-1 flex flex-col bg-background overflow-hidden">
          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto p-6">
                <div className="h-12 w-12 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-textColor">Ask about this paper</h3>
                <p className="text-xs text-mutedText mt-1.5 leading-relaxed">
                  Questions are answered using retrieved excerpts from this document. Each inquiry thread is preserved in your paper history.
                </p>
                <div className="mt-6 flex flex-col gap-2 w-full text-left">
                  <p className="text-[11px] font-semibold text-mutedText uppercase tracking-wider mb-1">
                    Suggested prompts:
                  </p>
                  {[
                    'What is the primary methodology introduced?',
                    'What benchmarks or datasets were used for evaluation?',
                    'What are the stated limitations of this approach?',
                  ].map((sample, idx) => (
                    <button
                      key={idx}
                      onClick={() => setQuestion(sample)}
                      className="text-xs text-left p-2.5 rounded-sm bg-surface border border-borderColor hover:border-brand-500/60 hover:bg-brand-50/20 text-textColor transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              (() => {
                const latestAssistantIndex = [...messages]
                  .map((m, i) => (m.role === 'assistant' ? i : -1))
                  .filter((i) => i !== -1)
                  .pop();

                return messages.map((msg, idx) => (
                  <ChatMessage
                    key={idx}
                    message={msg}
                    isLatestAssistant={idx === latestAssistantIndex && !submitting}
                    onQuickPrompt={handleQuickAsk}
                    onSelectCitation={(cit) => {
                      setSelectedCitation(cit);
                      setActiveSideTab('citations');
                    }}
                  />
                ));
              })()
            )}

            {submitting && (
              <div className="flex items-center gap-3 p-4 bg-surface rounded-md border border-borderColor max-w-md animate-pulse">
                <div className="h-5 w-5 rounded-full border-2 border-brand-700 border-t-transparent animate-spin shrink-0" />
                <p className="text-xs text-mutedText font-medium">
                  Retrieving passages and formulating evidence-grounded answer...
                </p>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Composer Box */}
          <div className="p-4 bg-surface border-t border-borderColor shrink-0">
            {error && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-200 text-statusDanger rounded-xs text-xs">
                {error}
              </div>
            )}
            <form onSubmit={handleAskQuestion} className="flex gap-2">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question about this paper... (Press Enter to send)"
                rows={2}
                disabled={submitting}
                className="flex-1 p-3 text-sm bg-background border border-borderColor rounded-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-700/20 focus:border-brand-700"
              />
              <Button
                type="submit"
                disabled={!question.trim() || submitting}
                loading={submitting}
                className="self-end px-5 py-3 shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Right Side Panel: Citations, Summary, or Paper Threads */}
        <aside className="w-80 lg:w-96 border-l border-borderColor bg-surface overflow-y-auto p-4 hidden md:block shrink-0">
          {activeSideTab === 'citations' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-borderColor">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-brand-700" />
                  <h3 className="text-sm font-bold text-textColor">Retrieved Citations</h3>
                </div>
                <span className="text-xs font-semibold text-mutedText">
                  {activeCitations.length} sources
                </span>
              </div>

              {activeCitations.length === 0 ? (
                <div className="p-8 text-center text-xs text-mutedText">
                  <Info className="h-8 w-8 mx-auto mb-2 opacity-40 text-brand-700" />
                  Ask a question to see the retrieved passages and verifiable citations here.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeCitations.map((cit, idx) => (
                    <CitationCard
                      key={idx}
                      citation={cit}
                      isSelected={selectedCitation?.chunkId === cit.chunkId}
                      onClick={() => setSelectedCitation(cit)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSideTab === 'summary' && <SummaryView documentId={documentId} />}

          {activeSideTab === 'threads' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-borderColor">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-brand-700" />
                  <h3 className="text-sm font-bold text-textColor">Paper Threads</h3>
                </div>
                <button
                  type="button"
                  onClick={handleNewThread}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Thread</span>
                </button>
              </div>

              {threads.length === 0 ? (
                <div className="p-8 text-center text-xs text-mutedText">
                  <Info className="h-8 w-8 mx-auto mb-2 opacity-40 text-brand-700" />
                  No threads yet. Ask your first question to create a thread for this paper.
                </div>
              ) : (
                <div className="space-y-2">
                  {threads.map((t) => {
                    const isActive = conversationId === t.id;
                    return (
                      <div
                        key={t.id}
                        onClick={() => switchThread(t.id)}
                        className={`p-3 rounded-sm border cursor-pointer transition-all flex items-start justify-between gap-2 group ${
                          isActive
                            ? 'bg-brand-50/70 border-brand-700 ring-1 ring-brand-700'
                            : 'bg-surface border-borderColor hover:border-brand-500 hover:bg-black/[0.01]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-textColor truncate">
                            {t.title}
                          </p>
                          <p className="text-[11px] text-mutedText mt-1 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(t.lastMessageAt).toLocaleDateString()}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteThread(e, t.id)}
                          className="p-1 text-mutedText hover:text-statusDanger opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete thread"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
