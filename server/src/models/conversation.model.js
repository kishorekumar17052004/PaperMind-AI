import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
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
    title: {
      type: String,
      default: 'New Conversation',
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

conversationSchema.index({ ownerId: 1, updatedAt: -1 });
conversationSchema.index({ ownerId: 1, documentId: 1, updatedAt: -1 });

conversationSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    ownerId: this.ownerId.toString(),
    documentId: this.documentId ? this.documentId.toString() : null,
    title: this.title,
    lastMessageAt: this.lastMessageAt,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Conversation = mongoose.model('Conversation', conversationSchema);
