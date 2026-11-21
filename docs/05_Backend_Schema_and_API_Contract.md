# PaperMind AI

## 5. Backend Schema and API Contract

**Database:** MongoDB Atlas  
**ODM:** Mongoose  
**API style:** REST, JSON, multipart upload where required  
**Security baseline:** authentication plus ownership enforcement for every private resource.

### Collections & Core Schemas
1. **users**: `name`, `email` (unique, lowercase), `passwordHash`, `createdAt`, `updatedAt`
2. **documents**: `ownerId`, `title`, `originalFilename`, `storageKey`, `mimeType`, `sizeBytes`, `pageCount`, `status` (`uploaded`|`processing`|`ready`|`failed`|`deleting`), `processingStage`, `processingErrorCode`, `processingErrorMessage`, `chunkCount`, `embeddingModel`, `createdAt`, `updatedAt`, `processedAt`
3. **documentchunks**: `ownerId`, `documentId`, `chunkIndex`, `text`, `pageStart`, `pageEnd`, `embedding`, `embeddingModel`, `tokenCount`, `createdAt`, `updatedAt` (Unique compound index on `{ documentId: 1, chunkIndex: 1 }`)
4. **conversations**: `ownerId`, `documentId`, `title`, `lastMessageAt`, `createdAt`, `updatedAt`
5. **messages**: `ownerId`, `conversationId`, `documentId`, `role` (`user`|`assistant`), `content`, `citations` (array of chunkId, documentId, documentTitle, pageStart, pageEnd, excerpt), `model`, `usage`, `createdAt`
6. **summaries**: `ownerId`, `documentId`, `sections` (objective, methodology, dataset, findings, limitations, conclusion), `citations`, `model`, `createdAt`, `updatedAt`
