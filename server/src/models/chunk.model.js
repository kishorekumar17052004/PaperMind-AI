import mongoose from 'mongoose';

const documentChunkSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required'],
      index: true,
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: [true, 'Document ID is required'],
      index: true,
    },
    chunkIndex: {
      type: Number,
      required: [true, 'Chunk index is required'],
    },
    text: {
      type: String,
      required: [true, 'Chunk text is required'],
    },
    pageStart: {
      type: Number,
      default: null,
    },
    pageEnd: {
      type: Number,
      default: null,
    },
    embedding: {
      type: [Number],
      required: [true, 'Vector embedding is required'],
      select: false, // Don't return embedding array by default
    },
    embeddingModel: {
      type: String,
      required: true,
    },
    tokenCount: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index to prevent duplicate chunks per document
documentChunkSchema.index({ documentId: 1, chunkIndex: 1 }, { unique: true });

// Retrieval filtering index
documentChunkSchema.index({ ownerId: 1, documentId: 1 });

documentChunkSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    documentId: this.documentId.toString(),
    chunkIndex: this.chunkIndex,
    text: this.text,
    pageStart: this.pageStart,
    pageEnd: this.pageEnd,
    embeddingModel: this.embeddingModel,
    tokenCount: this.tokenCount,
  };
};

export const DocumentChunk = mongoose.model('DocumentChunk', documentChunkSchema);
