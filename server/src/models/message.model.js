import mongoose from 'mongoose';

const citationSchema = new mongoose.Schema(
  {
    chunkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DocumentChunk',
      required: true,
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
    },
    documentTitle: {
      type: String,
      default: '',
    },
    pageStart: {
      type: Number,
      default: 1,
    },
    pageEnd: {
      type: Number,
      default: 1,
    },
    excerpt: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: [10000, 'Message content cannot exceed 10000 characters'],
    },
    citations: {
      type: [citationSchema],
      default: [],
    },
    model: {
      type: String,
      default: null,
    },
    usage: {
      promptTokens: Number,
      completionTokens: Number,
      totalTokens: Number,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

messageSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    conversationId: this.conversationId.toString(),
    documentId: this.documentId ? this.documentId.toString() : null,
    role: this.role,
    content: this.content,
    citations: this.citations,
    model: this.model,
    createdAt: this.createdAt,
  };
};

export const Message = mongoose.model('Message', messageSchema);
