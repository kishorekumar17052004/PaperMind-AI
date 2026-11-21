import mongoose from 'mongoose';
import { DocumentChunk } from '../models/chunk.model.js';

/**
 * Computes cosine similarity between two numeric vectors
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Detects whether a chunk consists predominantly of bibliography / citations
 */
export function isBibliographyChunk(text) {
  if (!text) return false;
  const citationMatches = (text.match(/\[\d+\]/g) || []).length;
  const urlMatches = (text.match(/https?:\/\//gi) || []).length;
  const bibTerms = /arXiv:\d+|doi:\s*10\.|proceedings of|curran associates|in proc\.|conference on|urlhttps?:/i.test(text);
  return citationMatches >= 2 || (bibTerms && (citationMatches >= 1 || urlMatches >= 1));
}

/**
 * Searches chunks for a specific document and owner using vector similarity.
 * Uses Atlas Vector Search when available, with an exact in-memory fallback.
 * Includes academic heuristics:
 * - Deprioritizes pure bibliography entries for conceptual queries
 * - Anchors Page 1 / Abstract chunk so paper-level questions always succeed
 */
export async function searchDocumentChunks({ ownerId, documentId, queryEmbedding, topK = 6, question = '' }) {
  const oId = new mongoose.Types.ObjectId(ownerId);
  const dId = new mongoose.Types.ObjectId(documentId);

  const wantsReferences = /reference|citation|cited|bibliography|source list/i.test(question);

  let rawCandidates = [];

  try {
    // 1. Attempt Atlas Vector Search
    const pipeline = [
      {
        $vectorSearch: {
          index: 'vector_index',
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: 100,
          limit: topK * 3,
          filter: {
            ownerId: oId,
            documentId: dId,
          },
        },
      },
      {
        $project: {
          _id: 1,
          documentId: 1,
          chunkIndex: 1,
          text: 1,
          pageStart: 1,
          pageEnd: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
    ];

    const results = await DocumentChunk.aggregate(pipeline);
    if (results && results.length > 0) {
      rawCandidates = results.map((r) => ({
        chunkId: r._id.toString(),
        documentId: r.documentId.toString(),
        chunkIndex: r.chunkIndex,
        text: r.text,
        pageStart: r.pageStart,
        pageEnd: r.pageEnd,
        score: r.score || 1.0,
      }));
    }
  } catch (atlasError) {
    // Fallback if Atlas index is pending
  }

  // 2. Exact similarity fallback if Atlas Vector Search returned empty or threw
  if (rawCandidates.length === 0) {
    const chunks = await DocumentChunk.find({
      ownerId: oId,
      documentId: dId,
    }).select('+embedding');

    if (!chunks || chunks.length === 0) {
      return [];
    }

    rawCandidates = chunks.map((chunk) => {
      const score = cosineSimilarity(queryEmbedding, chunk.embedding);
      return {
        chunkId: chunk._id.toString(),
        documentId: chunk.documentId.toString(),
        chunkIndex: chunk.chunkIndex,
        text: chunk.text,
        pageStart: chunk.pageStart,
        pageEnd: chunk.pageEnd,
        score,
      };
    });
  }

  // 3. Apply bibliography deprioritization
  const adjustedCandidates = rawCandidates.map((c) => {
    let adjScore = c.score;
    if (!wantsReferences && isBibliographyChunk(c.text)) {
      adjScore *= 0.4; // Down-weight bibliography from crowding out core content
    }
    return {
      ...c,
      adjustedScore: adjScore,
    };
  });

  adjustedCandidates.sort((a, b) => b.adjustedScore - a.adjustedScore);
  const selectedChunks = adjustedCandidates.slice(0, topK);

  // 4. Always guarantee Abstract / Page 1 Anchor is present for paper-level queries
  const isHighLevelQuery = /problem|solved|about|goal|objective|purpose|summary|what is|overview|contribution|hypothesis|intro/i.test(question);
  if (isHighLevelQuery) {
    const hasIntro = selectedChunks.some((c) => c.chunkIndex === 0 || c.pageStart === 1);
    if (!hasIntro) {
      const introChunk = await DocumentChunk.findOne({
        documentId: dId,
        chunkIndex: 0,
      });

      if (introChunk) {
        selectedChunks.unshift({
          chunkId: introChunk._id.toString(),
          documentId: introChunk.documentId.toString(),
          chunkIndex: introChunk.chunkIndex,
          text: introChunk.text,
          pageStart: introChunk.pageStart,
          pageEnd: introChunk.pageEnd,
          score: 1.0,
        });
        if (selectedChunks.length > topK + 1) {
          selectedChunks.pop();
        }
      }
    }
  }

  // Sort chronologically by chunk index so the model reads the paper coherently
  selectedChunks.sort((a, b) => a.chunkIndex - b.chunkIndex);

  return selectedChunks;
}
