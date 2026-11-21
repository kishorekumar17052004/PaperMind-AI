import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { Card } from '../../components/common/Card.jsx';

export function CitationCard({ citation, isSelected = false, onClick }) {
  if (!citation) return null;

  const pageLabel =
    citation.pageStart === citation.pageEnd
      ? `Page ${citation.pageStart}`
      : `Pages ${citation.pageStart}–${citation.pageEnd}`;

  return (
    <Card
      onClick={onClick}
      className={`p-3.5 cursor-pointer text-left transition-all ${
        isSelected
          ? 'border-brand-700 bg-brand-50/50 ring-1 ring-brand-700'
          : 'hover:border-brand-500/50 hover:bg-black/[0.01]'
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-xs text-[11px] font-semibold bg-brand-100 text-brand-800">
          <BookOpen className="h-3 w-3" />
          {pageLabel}
        </span>
        <span className="text-[10px] text-mutedText font-mono">
          Chunk #{citation.chunkId ? citation.chunkId.slice(-4) : 'src'}
        </span>
      </div>

      <p className="text-xs text-textColor leading-relaxed italic bg-surface/80 p-2 rounded-xs border border-borderColor/60 line-clamp-4">
        "{citation.excerpt}"
      </p>

      {citation.documentTitle && (
        <p className="text-[11px] text-mutedText mt-2 truncate font-medium">
          Source: {citation.documentTitle}
        </p>
      )}
    </Card>
  );
}
