import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      unique: true,
    },
    sections: {
      objective: { type: String, default: 'Not identified in the extracted text.' },
      methodology: { type: String, default: 'Not identified in the extracted text.' },
      dataset: { type: String, default: 'Not identified in the extracted text.' },
      findings: { type: String, default: 'Not identified in the extracted text.' },
      limitations: { type: String, default: 'Not identified in the extracted text.' },
      conclusion: { type: String, default: 'Not identified in the extracted text.' },
    },
    citations: {
      type: Array,
      default: [],
    },
    model: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

summarySchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    documentId: this.documentId.toString(),
    sections: this.sections,
    citations: this.citations,
    model: this.model,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Summary = mongoose.model('Summary', summarySchema);
