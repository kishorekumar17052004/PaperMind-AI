import React, { useState } from 'react';
import { FileText, RefreshCw, AlertCircle, CheckCircle2, Bookmark } from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { CitationCard } from './CitationCard.jsx';
import { api } from '../../services/api.js';

export function SummaryView({ documentId, initialSummary = null, onSummaryUpdated }) {
  const [summary, setSummary] = useState(initialSummary);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchSummary = async (refresh = false) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.documents.getSummary(documentId, refresh);
      setSummary(res.summary);
      if (onSummaryUpdated) onSummaryUpdated(res.summary);
    } catch (err) {
      setError(err.message || 'Failed to generate summary.');
    } finally {
      setLoading(false);
    }
  };

  const sectionKeys = [
    { key: 'objective', label: '1. Research Objective' },
    { key: 'methodology', label: '2. Methodology & Approach' },
    { key: 'dataset', label: '3. Dataset & Benchmarks' },
    { key: 'findings', label: '4. Key Findings & Contributions' },
    { key: 'limitations', label: '5. Limitations & Assumptions' },
    { key: 'conclusion', label: '6. Conclusion & Takeaways' },
  ];

  if (!summary && !loading) {
    return (
      <Card className="p-6 text-center space-y-4">
        <div className="h-12 w-12 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center mx-auto">
          <FileText className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-textColor">Structured Academic Summary</h3>
          <p className="text-xs text-mutedText mt-1 max-w-sm mx-auto">
            Extract a 6-part academic breakdown covering objective, methods, datasets, findings, limitations, and conclusion.
          </p>
        </div>
        {error && <p className="text-xs text-statusDanger">{error}</p>}
        <Button onClick={() => fetchSummary(false)} className="gap-2">
          <FileText className="h-4 w-4" />
          Generate Structured Summary
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-borderColor">
        <div className="flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-brand-700" />
          <h3 className="text-sm font-bold text-textColor">Structured Summary</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchSummary(true)}
          loading={loading}
          className="gap-1.5 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Regenerate
        </Button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-statusDanger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center space-y-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-700 border-t-transparent mx-auto" />
          <p className="text-xs text-mutedText font-medium">Synthesizing document sections...</p>
        </div>
      ) : summary?.sections ? (
        <div className="space-y-4">
          {sectionKeys.map(({ key, label }) => {
            const content = summary.sections[key] || 'Not identified in the extracted text.';
            const isMissing = content.toLowerCase().includes('not identified');

            return (
              <Card key={key} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-textColor uppercase tracking-wider">{label}</h4>
                  {isMissing && (
                    <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      Incomplete Evidence
                    </span>
                  )}
                </div>
                <p className={`text-xs leading-relaxed ${isMissing ? 'text-mutedText italic' : 'text-textColor'}`}>
                  {content}
                </p>
              </Card>
            );
          })}

          {summary.citations && summary.citations.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-borderColor">
              <h4 className="text-xs font-bold text-textColor uppercase tracking-wider">Supporting Passages</h4>
              <div className="space-y-2">
                {summary.citations.map((citation, idx) => (
                  <CitationCard key={idx} citation={citation} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
