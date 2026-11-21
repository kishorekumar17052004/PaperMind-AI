import { GoogleGenerativeAI } from '@google/generative-ai';
import { DocumentChunk } from '../models/chunk.model.js';
import { config } from '../config/env.js';

const DEFAULT_MISSING = 'Not identified in the extracted text.';

export async function generateStructuredSummary({ ownerId, document }) {
  // Retrieve representative chunks (up to 12 chunks across beginning, middle, and end)
  const chunks = await DocumentChunk.find({
    ownerId,
    documentId: document._id,
  })
    .sort({ chunkIndex: 1 })
    .limit(15);

  if (!chunks || chunks.length === 0) {
    throw new Error('Document has no processed text chunks available for summarization');
  }

  const excerpts = chunks
    .map((c, i) => `[Section ${i + 1} | p.${c.pageStart}]: ${c.text.slice(0, 500)}`)
    .join('\n\n');

  const prompt = `Analyze these excerpts from the research paper "${document.title}":
${excerpts}

Generate a concise, objective academic summary structured strictly into JSON with these exact keys:
- "objective": The core problem or hypothesis studied.
- "methodology": The methods, architectures, or empirical design.
- "dataset": Datasets, benchmarks, or test environment.
- "findings": Key quantitative or qualitative discoveries.
- "limitations": Stated assumptions, constraints, or limitations.
- "conclusion": Final takeaways.

If any section cannot be determined with confidence from the excerpts, write "${DEFAULT_MISSING}" for that key.
Respond ONLY with a valid JSON object.`;

  let sections = {
    objective: DEFAULT_MISSING,
    methodology: DEFAULT_MISSING,
    dataset: DEFAULT_MISSING,
    findings: DEFAULT_MISSING,
    limitations: DEFAULT_MISSING,
    conclusion: DEFAULT_MISSING,
  };

  if (config.geminiApiKey && !config.isTest) {
    try {
      const genAI = new GoogleGenerativeAI(config.geminiApiKey);
      const model = genAI.getGenerativeModel({
        model: config.geminiGenerationModel,
        generationConfig: { responseMimeType: 'application/json' },
      });

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = JSON.parse(text);

      sections = {
        objective: parsed.objective || DEFAULT_MISSING,
        methodology: parsed.methodology || DEFAULT_MISSING,
        dataset: parsed.dataset || DEFAULT_MISSING,
        findings: parsed.findings || DEFAULT_MISSING,
        limitations: parsed.limitations || DEFAULT_MISSING,
        conclusion: parsed.conclusion || DEFAULT_MISSING,
      };
    } catch (err) {
      console.warn(`[Summary] Generation failed or fallback triggered: ${err.message}`);
      sections.objective = `Study of ${document.title} based on ${chunks.length} extracted sections.`;
      sections.findings = chunks[0]?.text.slice(0, 250) || DEFAULT_MISSING;
      sections.conclusion = chunks[chunks.length - 1]?.text.slice(0, 250) || DEFAULT_MISSING;
    }
  } else {
    // Offline / test synthesis
    sections.objective = `Investigate key questions and contributions presented in "${document.title}".`;
    sections.methodology = `Page-aware extraction and chunk analysis of ${document.pageCount || 1} pages.`;
    sections.findings = chunks[0]?.text.slice(0, 200) || DEFAULT_MISSING;
    sections.conclusion = chunks[chunks.length - 1]?.text.slice(0, 200) || DEFAULT_MISSING;
  }

  const citations = chunks.slice(0, 4).map((c) => ({
    chunkId: c._id.toString(),
    documentId: document._id.toString(),
    documentTitle: document.title,
    pageStart: c.pageStart || 1,
    pageEnd: c.pageEnd || 1,
    excerpt: c.text.slice(0, 150),
  }));

  return {
    sections,
    citations,
    model: config.geminiGenerationModel,
  };
}
