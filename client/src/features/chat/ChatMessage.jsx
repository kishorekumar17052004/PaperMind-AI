import React from 'react';
import { User, Sparkles, BookOpen, AlertTriangle } from 'lucide-react';
import { ProfessionalContent } from './ProfessionalContent.jsx';

export function ChatMessage({ message, onSelectCitation }) {
  const isUser = message.role === 'user';
  const hasCitations = message.citations && message.citations.length > 0;
  const isInsufficient = message.content.toLowerCase().includes('not enough evidence');

  return (
    <div className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="h-8 w-8 rounded-sm bg-brand-700 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
          <Sparkles className="h-4 w-4" />
        </div>
      )}

      <div className={`max-w-2xl space-y-2 ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`p-4 rounded-md text-sm leading-relaxed shadow-xs ${
            isUser
              ? 'bg-brand-700 text-white rounded-br-xs'
              : 'bg-surface text-textColor border border-borderColor rounded-bl-xs'
          }`}
        >
          {isInsufficient && !isUser && (
            <div className="mb-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              <span>Evidence Boundary Acknowledged</span>
            </div>
          )}

          {isUser ? (
            <div className="whitespace-pre-wrap">{message.content}</div>
          ) : (
            <ProfessionalContent content={message.content} />
          )}
        </div>

        {/* Verifiable Citation tags */}
        {!isUser && hasCitations && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 pl-1">
            <span className="text-[11px] font-semibold text-mutedText uppercase tracking-wider mr-1">
              Sources:
            </span>
            {message.citations.map((citation, idx) => {
              const label =
                citation.pageStart === citation.pageEnd
                  ? `Page ${citation.pageStart}`
                  : `p.${citation.pageStart}-${citation.pageEnd}`;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectCitation && onSelectCitation(citation)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-brand-100/80 text-brand-800 border border-brand-200 hover:bg-brand-200 hover:border-brand-500 transition-colors"
                >
                  <BookOpen className="h-3 w-3" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="text-[10px] text-mutedText px-1">
          {new Date(message.createdAt || Date.now()).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>

      {isUser && (
        <div className="h-8 w-8 rounded-sm bg-brand-100 text-brand-800 flex items-center justify-center shrink-0 mt-0.5">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
