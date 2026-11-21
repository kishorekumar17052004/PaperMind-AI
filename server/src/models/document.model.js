import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    originalFilename: {
      type: String,
      required: [true, 'Original filename is required'],
      trim: true,
    },
    storageKey: {
      type: String,
      required: [true, 'Storage key is required'],
      select: false, // Never expose raw server storage key by default
    },
    mimeType: {
      type: String,
      required: true,
      enum: ['application/pdf'],
    },
    sizeBytes: {
      type: Number,
      required: true,
    },
    pageCount: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: ['uploaded', 'processing', 'ready', 'failed', 'deleting'],
      default: 'uploaded',
      index: true,
    },
    processingStage: {
      type: String,
      default: null,
    },
    processingErrorCode: {
      type: String,
      default: null,
    },
    processingErrorMessage: {
      type: String,
      default: null,
    },
    chunkCount: {
      type: Number,
      default: 0,
    },
    embeddingModel: {
      type: String,
      default: null,
    },
    processedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for user query patterns
documentSchema.index({ ownerId: 1, createdAt: -1 });
documentSchema.index({ ownerId: 1, status: 1, createdAt: -1 });

// Safe public representation
documentSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    ownerId: this.ownerId.toString(),
    title: this.title,
    originalFilename: this.originalFilename,
    mimeType: this.mimeType,
    sizeBytes: this.sizeBytes,
    pageCount: this.pageCount,
    status: this.status,
    processingStage: this.processingStage,
    processingErrorCode: this.processingErrorCode,
    processingErrorMessage: this.processingErrorMessage,
    chunkCount: this.chunkCount,
    embeddingModel: this.embeddingModel,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
    processedAt: this.processedAt,
  };
};

export const Document = mongoose.model('Document', documentSchema);
