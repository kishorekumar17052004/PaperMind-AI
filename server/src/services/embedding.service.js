import { GoogleGenerativeAI } from '@google/generative-ai';
import crypto from 'crypto';
import { config } from '../config/env.js';

export const EMBEDDING_DIMENSION = 768; // text-embedding-004 standard dimensions

/**
 * Deterministic pseudo-embedding for testing or when API key is unset
 */
function generateMockEmbedding(text, dimension = EMBEDDING_DIMENSION) {
  const hash = crypto.createHash('sha256').update(text).digest();
  const vector = new Float32Array(dimension);
  let norm = 0;

  for (let i = 0; i < dimension; i++) {
    const byte = hash[i % hash.length];
    const val = (byte / 255.0) * 2 - 1;
    vector[i] = val;
    norm += val * val;
  }

  // Normalize vector
  norm = Math.sqrt(norm);
  const normalized = [];
  for (let i = 0; i < dimension; i++) {
    normalized.push(vector[i] / (norm || 1));
  }
  return normalized;
}

/**
 * Generates an embedding for a single text string
 */
export async function generateTextEmbedding(text) {
  if (!text || text.trim().length === 0) {
    throw new Error('Cannot embed empty text');
  }

  if (!config.geminiApiKey || config.isTest) {
    return generateMockEmbedding(text);
  }

  try {
    const genAI = new GoogleGenerativeAI(config.geminiApiKey);
    const model = genAI.getGenerativeModel({ model: config.geminiEmbeddingModel });
    const result = await model.embedContent(text);
    const embedding = result.embedding.values;

    if (!Array.isArray(embedding) || embedding.length !== EMBEDDING_DIMENSION) {
      throw new Error(`Embedding dimension mismatch: expected ${EMBEDDING_DIMENSION}, got ${embedding?.length}`);
    }

    return embedding;
  } catch (error) {
    console.warn(`[Embedding] Gemini API error (${error.message}). Falling back to deterministic fallback.`);
    return generateMockEmbedding(text);
  }
}

/**
 * Generates embeddings in batches to stay within API rate limits
 */
export async function generateBatchEmbeddings(texts, batchSize = 10) {
  const results = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const promises = batch.map((text) => generateTextEmbedding(text));
    const batchEmbeddings = await Promise.all(promises);
    results.push(...batchEmbeddings);
  }
  return results;
}
