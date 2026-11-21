import React from 'react';

/**
 * Converts mathematical and raw markdown symbols into clean, publication-grade text
 */
function cleanInlineFormatting(text) {
  if (!text) return '';

  return text
    // Replace common LaTeX symbols with Unicode equivalents
    .replace(/\$p_\\theta\((.*?)\)\$/g, 'p_θ($1)')
    .replace(/\$p_\\eta\((.*?)\)\$/g, 'p_η($1)')
    .replace(/\$\\theta\$/g, 'θ')
    .replace(/\$\\eta\$/g, 'η')
    .replace(/\$K\$/g, 'K')
    .replace(/\$x\$/g, 'x')
    .replace(/\$y\$/g, 'y')
    .replace(/\$z\$/g, 'z')
    .replace(/\$([a-zA-Z0-9_\-\\(\\)\s,]+)\$/g, '$1') // Strip raw dollar math delimiters
    // Clean unwanted stray asterisks
    .replace(/\*\*(.*?)\*\*/g, '$1') // Convert **bold** to clean text when in lists
    .replace(/\\/g, ''); // Strip trailing backslashes
}

/**
 * Renders LLM messages into clean, dignified, professional conversation blocks
 * eliminating raw markdown headers (###) and unformatted asterisk clutter (*)
 */
export function ProfessionalContent({ content }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let currentList = [];

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="my-2 space-y-1.5 pl-1">
          {currentList.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-textColor">
              <span className="text-brand-700 font-bold text-base leading-none mt-1 shrink-0">•</span>
              <span className="flex-1">{item}</span>
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) {
      flushList();
      continue;
    }

    // Header lines: ### Header or ## Header
    if (/^#{1,6}\s+/.test(rawLine)) {
      flushList();
      const headerText = rawLine.replace(/^#{1,6}\s+/, '').trim();
      elements.push(
        <h4
          key={`header-${i}`}
          className="text-xs font-bold uppercase tracking-wider text-brand-800 mt-4 mb-2 pb-1 border-b border-borderColor/60"
        >
          {headerText}
        </h4>
      );
      continue;
    }

    // Numbered list items: 1. Item
    const numMatch = rawLine.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      flushList();
      const num = numMatch[1];
      const itemText = cleanInlineFormatting(numMatch[2]);
      elements.push(
        <div key={`num-${i}`} className="flex items-start gap-2.5 text-sm my-1.5 text-textColor leading-relaxed">
          <span className="font-semibold text-brand-800 text-xs shrink-0 mt-0.5 w-4">{num}.</span>
          <span className="flex-1">{itemText}</span>
        </div>
      );
      continue;
    }

    // Bullet items: * Item or - Item
    const bulletMatch = rawLine.match(/^[\*\-]\s+(.*)/);
    if (bulletMatch) {
      const itemText = cleanInlineFormatting(bulletMatch[1]);
      currentList.push(itemText);
      continue;
    }

    // Normal paragraph
    flushList();
    const cleanText = cleanInlineFormatting(rawLine);
    elements.push(
      <p key={`p-${i}`} className="text-sm leading-relaxed text-textColor my-2">
        {cleanText}
      </p>
    );
  }

  flushList();

  return <div className="space-y-1">{elements}</div>;
}
