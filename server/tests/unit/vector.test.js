import { test, describe } from 'node:test';
import assert from 'node:assert';
import { cosineSimilarity } from '../../src/services/vector.service.js';
import { generateTextEmbedding, EMBEDDING_DIMENSION } from '../../src/services/embedding.service.js';

describe('Vector & Embedding Unit Tests', () => {
  test('generates normalized 768-dimension embeddings', async () => {
    const text = 'Retrieval augmented generation connects LLMs to verified sources.';
    const embedding = await generateTextEmbedding(text);
    
    assert.strictEqual(embedding.length, EMBEDDING_DIMENSION);
    
    // Check vector is unit normalized (sum of squares ~ 1)
    const norm = embedding.reduce((acc, v) => acc + v * v, 0);
    assert.ok(Math.abs(norm - 1.0) < 0.01, `Expected norm ~ 1, got ${norm}`);
  });

  test('cosine similarity computes 1.0 for identical vectors and correct relative similarity', async () => {
    const vecA = [1, 0, 0];
    const vecB = [1, 0, 0];
    const vecC = [0, 1, 0];

    assert.strictEqual(cosineSimilarity(vecA, vecB), 1);
    assert.strictEqual(cosineSimilarity(vecA, vecC), 0);
  });
});
