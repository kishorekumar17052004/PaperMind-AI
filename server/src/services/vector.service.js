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
 * Searches chunks for a specific document and owner using vector similarity.
 * Uses Atlas Vector Search when available, with an exact in-memory fallback.
 */
export async function searchDocumentChunks({ ownerId, documentId, queryEmbedding, topK = 4 }) {
  const oId = new mongoose.Types.ObjectId(ownerId);
  const dId = new mongoose.Types.ObjectId(documentId);

  try {
    // 1. Attempt Atlas Vector Search
    const pipeline = [
      {
        $vectorSearch: {
          index: 'vector_index',
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: 50,
          limit: topK,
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
      return results.map((r) => ({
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
    // Atlas Vector Search index might not be configured on this cluster
    // Proceed to fallback
  }

  // 2. Exact similarity fallback (queries chunks with embedding, calculates similarity in JS)
  const chunks = await DocumentChunk.find({
    ownerId: oId,
    documentId: dId,
  }).select('+embedding');

  if (!chunks || chunks.length === 0) {
    return [];
  }

  const scored = chunks.map((chunk) => {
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

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}
