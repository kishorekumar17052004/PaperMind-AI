import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileSearch,
  FileText,
  ArrowRight,
  CheckCircle2,
  Database,
  Lock,
  Layers,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';

export function LandingPage() {
  const capabilities = [
    {
      icon: FileSearch,
      title: 'Page-Aware Extraction',
      description:
        'Ingest scientific and academic PDFs. Text is extracted with precise page boundaries, preserving context so every citation points to an exact page number.',
    },
    {
      icon: ShieldCheck,
      title: 'Evidence-Grounded Retrieval',
      description:
        'Answers are synthesized exclusively from verified passages within your paper. When evidence is insufficient, the system explicitly acknowledges the boundary rather than speculating.',
    },
    {
      icon: FileText,
      title: 'Structured Research Summaries',
      description:
        'Generate rigorous 6-part academic breakdowns: Research Objective, Methodology, Dataset & Benchmarks, Key Findings, Limitations, and Conclusions.',
    },
    {
      icon: Database,
      title: 'Atlas Vector Search',
      description:
        'Powered by 768-dimensional semantic embeddings with MongoDB Atlas Vector Search, filtered strictly by owner and document ID for sub-second retrieval.',
    },
    {
      icon: Lock,
      title: 'Isolated Multi-Tenant Security',
      description:
        'Documents and conversations are encrypted and isolated per user. Strict tenant boundaries ensure zero cross-user data leakage.',
    },
    {
      icon: BookOpen,
      title: 'Audit-Ready Citation Trail',
      description:
        'Every response includes inspectable citation cards containing the raw source snippet, page numbers, and similarity relevance scores.',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Upload Research Paper',
      description: 'Upload any academic or scientific PDF. The engine performs page-by-page extraction and text normalization.',
    },
    {
      step: '02',
      title: 'Vector Indexing & Chunking',
      description: 'Text is partitioned into overlapping semantic chunks and embedded into 768-dimensional vectors in Atlas.',
    },
    {
      step: '03',
      title: 'Grounded Analysis & Q&A',
      description: 'Query your paper with complex research questions and receive answers strictly tied to verifiable page excerpts.',
    },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-background">
      {/* Hero Section */}
      <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold tracking-wide mb-6">
          <Layers className="h-3.5 w-3.5" />
          <span>Evidence-Grounded Scientific Paper Analysis</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-textColor max-w-4xl mx-auto leading-tight">
          AI-Powered Research Workspace for Scientific Literature
        </h1>

        <p className="mt-6 text-base sm:text-lg text-mutedText max-w-2xl mx-auto leading-relaxed">
          Extract insights, interrogate complex findings, and generate structured summaries from academic PDFs with exact page-level citations and strict evidence boundaries.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link to="/register">
            <Button size="lg" className="w-full sm:w-auto gap-2">
              Start Researching Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Sign In to Your Library
            </Button>
          </Link>
        </div>

        {/* Quiet Trust Signals */}
        <div className="mt-10 pt-6 border-t border-borderColor/60 flex flex-wrap justify-center gap-y-2.5 gap-x-8 text-xs font-medium text-mutedText">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-statusSuccess" />
            Verifiable Page Citations
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-statusSuccess" />
            Zero Cross-User Data Leakage
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-statusSuccess" />
            Strict Evidence Boundaries
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-statusSuccess" />
            Atlas Vector Search Powered
          </span>
        </div>

        {/* High-Fidelity Product UI Preview */}
        <div className="mt-14 max-w-4xl mx-auto rounded-lg border border-borderColor bg-surface shadow-card overflow-hidden text-left">
          {/* Mock Window Title Bar */}
          <div className="px-4 py-3 border-b border-borderColor bg-brand-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs font-medium text-mutedText">
                Workspace / Attention-Is-All-You-Need.pdf
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-xs bg-brand-100/70 text-brand-800">
                Indexed • 768d
              </span>
            </div>
          </div>

          {/* Mock Interactive Chat & Grounding Preview */}
          <div className="p-5 sm:p-7 space-y-5">
            {/* User Query */}
            <div className="flex items-start gap-3">
              <div className="h-7 w-7 rounded-full bg-brand-100 text-brand-800 text-xs font-bold flex items-center justify-center shrink-0">
                Q
              </div>
              <div className="bg-brand-50/60 border border-brand-100 rounded-md p-3 text-xs sm:text-sm text-textColor max-w-xl">
                What is the computational complexity of the self-attention layer per step compared to recurrent layers?
              </div>
            </div>

            {/* AI Grounded Response */}
            <div className="flex items-start gap-3">
              <div className="h-7 w-7 rounded-full bg-brand-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="space-y-3 max-w-2xl">
                <div className="bg-surface border border-borderColor rounded-md p-4 text-xs sm:text-sm text-textColor space-y-2">
                  <p className="leading-relaxed">
                    According to <strong>Table 1 on Page 6</strong>, self-attention layers exhibit a total computational complexity per layer of{' '}
                    <code className="px-1.5 py-0.5 bg-brand-50 border border-brand-200/80 rounded text-brand-800 font-mono text-xs">
                      O(n² · d)
                    </code>
                    , whereas recurrent layers require{' '}
                    <code className="px-1.5 py-0.5 bg-brand-50 border border-brand-200/80 rounded text-brand-800 font-mono text-xs">
                      O(n · d²)
                    </code>
                    .
                  </p>
                  <p className="text-mutedText leading-relaxed">
                    When sequence length <em>n</em> is smaller than representation dimensionality <em>d</em>, self-attention layers are faster and offer <em>O(1)</em> sequential operations, enabling complete parallelization.
                  </p>

                  {/* Verified Citation Pill */}
                  <div className="pt-2 border-t border-borderColor/60 flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-sm flex items-center gap-1">
                      <BookOpen className="h-3 w-3" />
                      Source Citation: Page 6, Section 3.5
                    </span>
                    <span className="text-[11px] text-mutedText">
                      Similarity Score: 98.2%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Capabilities Grid */}
      <section className="py-16 bg-surface border-y border-borderColor">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-textColor tracking-tight">
              Built for Academic Rigor and Verifiability
            </h2>
            <p className="mt-3 text-mutedText text-sm sm:text-base">
              Engineered specifically for academic literature where precision and source transparency are non-negotiable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map((item, index) => (
              <Card key={index} className="p-6 hover:border-brand-500/40 transition-all flex flex-col justify-between">
                <div>
                  <div className="h-10 w-10 rounded-sm bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-textColor mb-2">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-mutedText leading-relaxed">{item.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Step Ingestion & Analysis Workflow */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-textColor tracking-tight">
            How PaperMind AI Works
          </h2>
          <p className="mt-2 text-sm text-mutedText">
            From raw scientific publication to verified knowledge synthesis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {workflowSteps.map((ws, i) => (
            <div key={i} className="p-6 rounded-md bg-surface border border-borderColor relative flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-brand-700 mb-2 block">{ws.step}</span>
                <h3 className="text-base font-semibold text-textColor mb-2">{ws.title}</h3>
                <p className="text-xs text-mutedText leading-relaxed">{ws.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="rounded-md bg-brand-700 text-white p-8 sm:p-10 text-center relative overflow-hidden shadow-card">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Elevate Your Scientific Literature Review
          </h2>
          <p className="mt-3 text-brand-100 max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
            Create a private research library, upload your scientific papers, and explore findings with complete citation confidence.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register">
              <button className="bg-white text-brand-800 hover:bg-brand-50 font-semibold px-6 py-2.5 rounded-sm text-sm transition-colors shadow-sm">
                Get Started Free
              </button>
            </Link>
            <Link to="/login">
              <button className="bg-brand-800/80 hover:bg-brand-800 text-white border border-brand-500/50 font-semibold px-6 py-2.5 rounded-sm text-sm transition-colors">
                Sign In to Library
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-borderColor bg-surface/50 text-center text-xs text-mutedText">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-textColor">PaperMind AI</span>
            <span>—</span>
            <span>Evidence-Grounded Research Workspace</span>
          </div>
          <p>© {new Date().getFullYear()} PaperMind AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
