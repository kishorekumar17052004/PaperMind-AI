import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, FileSearch, FileText, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';

export function LandingPage() {
  const features = [
    {
      icon: FileSearch,
      title: 'Page-Aware Extraction',
      description:
        'Upload complex academic papers. Text is extracted by page, normalized, and chunked with boundary tracking so every finding points to an exact page.',
    },
    {
      icon: ShieldCheck,
      title: 'Evidence-Grounded Answers',
      description:
        'Retrieval-Augmented Generation answers questions exclusively using verified passages from your paper. When evidence is missing, it explicitly tells you.',
    },
    {
      icon: FileText,
      title: 'Structured Research Summaries',
      description:
        'Generate instant 6-part breakdowns: Objective, Methodology, Dataset, Key Findings, Limitations, and Conclusion with cited source references.',
    },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-xs font-semibold uppercase tracking-wider mb-8">
          <Layers className="h-3.5 w-3.5" />
          <span>Evidence-First Academic Assistant</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-textColor max-w-4xl mx-auto leading-tight">
          Read less. <br />
          <span className="text-brand-700">Understand more.</span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-mutedText max-w-2xl mx-auto leading-relaxed">
          A calm, credible AI workspace designed for researchers, developers, and students.
          Explore complex scientific papers with verifiable page-level citations and grounded Q&A.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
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
        <div className="mt-12 pt-8 border-t border-borderColor/60 flex flex-wrap justify-center gap-y-3 gap-x-8 text-xs text-mutedText">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-brand-500" />
            Verifiable Page Citations
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-brand-500" />
            Zero Cross-User Data Leakage
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-brand-500" />
            Transparent Evidence Boundaries
          </span>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="py-16 bg-surface border-y border-borderColor">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-textColor">
              Designed for depth, not superficial chat
            </h2>
            <p className="mt-3 text-mutedText text-sm sm:text-base">
              Generic chatbots guess from general internet knowledge. PaperMind AI grounds every response directly in your uploaded paper.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feat, index) => (
              <Card key={index} className="p-7 hover:border-brand-500/40 transition-all">
                <div className="h-12 w-12 rounded-sm bg-brand-50 text-brand-700 flex items-center justify-center mb-5">
                  <feat.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-textColor mb-2">{feat.title}</h3>
                <p className="text-sm text-mutedText leading-relaxed">{feat.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Evidence & Integrity Callout */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="rounded-md bg-brand-700 text-white p-8 sm:p-10 text-center relative overflow-hidden shadow-card">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Evidence before confidence.
          </h2>
          <p className="mt-4 text-brand-100 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            PaperMind AI is built on the principle that academic honesty matters. Citations link directly to stored document chunks so you can audit any claim.
          </p>
          <div className="mt-8">
            <Link to="/register">
              <button className="bg-white text-brand-800 hover:bg-brand-50 font-semibold px-6 py-2.5 rounded-sm text-sm transition-colors shadow-sm">
                Open Your Research Workspace
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-borderColor bg-surface/50 text-center text-xs text-mutedText">
        <div className="max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} PaperMind AI. Read less. Understand more. Built with React, Node.js, Atlas Vector Search & Gemini.</p>
        </div>
      </footer>
    </div>
  );
}
