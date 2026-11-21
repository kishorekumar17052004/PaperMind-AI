import { test, describe } from 'node:test';
import assert from 'node:assert';
import { createChunksFromPages } from '../../src/services/chunk.service.js';

describe('Chunk Service Unit Tests', () => {
  test('returns empty array when input pages is empty', () => {
    const chunks = createChunksFromPages([]);
    assert.deepStrictEqual(chunks, []);
  });

  test('chunks multi-page content accurately tracking page boundaries', () => {
    const pages = [
      { pageNumber: 1, text: 'This is page one text. It introduces the research problem and key hypotheses.' },
      { pageNumber: 2, text: 'This is page two text. It details the methodology, dataset collection, and model setup.' },
      { pageNumber: 3, text: 'This is page three text. It presents experimental evaluation, accuracy metrics, and discussion.' },
    ];

    const chunks = createChunksFromPages(pages, { chunkSize: 120, chunkOverlap: 20 });
    assert.ok(chunks.length >= 3);
    
    // Check sequential index
    chunks.forEach((chunk, idx) => {
      assert.strictEqual(chunk.chunkIndex, idx);
      assert.ok(chunk.pageStart >= 1);
      assert.ok(chunk.pageEnd >= chunk.pageStart);
      assert.ok(chunk.tokenCount > 0);
      assert.ok(typeof chunk.text === 'string');
    });

    // Check first chunk begins at page 1
    assert.strictEqual(chunks[0].pageStart, 1);
  });
});
