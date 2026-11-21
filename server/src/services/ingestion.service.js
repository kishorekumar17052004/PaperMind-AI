import { Document } from '../models/document.model.js';
import { DocumentChunk } from '../models/chunk.model.js';
import { extractPdfText } from './pdf.service.js';
import { createChunksFromPages } from './chunk.service.js';
import { generateBatchEmbeddings } from './embedding.service.js';
import { getFilePath } from './storage.service.js';
import { config } from '../config/env.js';

/**
 * Orchestrates the end-to-end ingestion pipeline:
 * extraction -> chunking -> batch embeddings -> persistence -> ready state
 */
export async function processDocument(documentId) {
  const document = await Document.findById(documentId).select('+storageKey');
  if (!document) {
    throw new Error(`Document ${documentId} not found`);
  }

  // Idempotency: if already ready, nothing to do
  if (document.status === 'ready') {
    return document;
  }

  try {
    // 1. Stage: extracting_text
    document.status = 'processing';
    document.processingStage = 'extracting_text';
    document.processingErrorCode = null;
    document.processingErrorMessage = null;
    await document.save();

    const filePath = getFilePath(document.storageKey);
    const extractionResult = await extractPdfText(filePath);
    document.pageCount = extractionResult.pageCount;

    // 2. Stage: chunking
    document.processingStage = 'chunking';
    await document.save();

    const chunks = createChunksFromPages(extractionResult.pages, {
      chunkSize: 800,
      chunkOverlap: 150,
    });

    if (chunks.length === 0) {
      throw new Error('No readable text chunks could be produced from this document');
    }

    // 3. Clear pre-existing chunks for safe retry idempotency
    await DocumentChunk.deleteMany({ documentId: document._id });

    // 4. Stage: generating_embeddings
    document.processingStage = 'generating_embeddings';
    await document.save();

    const chunkTexts = chunks.map((c) => c.text);
    const embeddings = await generateBatchEmbeddings(chunkTexts, 10);

    // 5. Stage: indexing & persistence
    document.processingStage = 'indexing';
    await document.save();

    const chunkDocuments = chunks.map((chunk, index) => ({
      ownerId: document.ownerId,
      documentId: document._id,
      chunkIndex: chunk.chunkIndex,
      text: chunk.text,
      pageStart: chunk.pageStart,
      pageEnd: chunk.pageEnd,
      embedding: embeddings[index],
      embeddingModel: config.geminiEmbeddingModel,
      tokenCount: chunk.tokenCount,
    }));

    await DocumentChunk.insertMany(chunkDocuments);

    // 6. Finalize: ready
    document.status = 'ready';
    document.processingStage = 'completed';
    document.chunkCount = chunks.length;
    document.embeddingModel = config.geminiEmbeddingModel;
    document.processedAt = new Date();
    await document.save();

    return document;
  } catch (error) {
    console.error(`[Ingestion] Failed for document ${documentId}:`, error.message);
    document.status = 'failed';
    document.processingStage = 'failed';
    document.processingErrorCode = error.code || 'PROCESSING_ERROR';
    document.processingErrorMessage = error.message || 'Failed to process document';
    await document.save();

    // Clean up partial chunks on failure
    await DocumentChunk.deleteMany({ documentId: document._id }).catch(() => {});
    return document;
  }
}
