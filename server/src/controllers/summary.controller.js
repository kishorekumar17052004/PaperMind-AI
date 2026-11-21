import mongoose from 'mongoose';
import { Document } from '../models/document.model.js';
import { Summary } from '../models/summary.model.js';
import { generateStructuredSummary } from '../services/summary.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export async function generateDocumentSummary(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'Invalid document ID format', 400, 'INVALID_ID');
    }

    const document = await Document.findById(id);
    if (!document || document.ownerId.toString() !== req.user.id) {
      return errorResponse(res, 'Document not found or access denied', 404, 'NOT_FOUND');
    }

    if (document.status !== 'ready') {
      return errorResponse(
        res,
        `Cannot summarize document with status: ${document.status}. Must be ready.`,
        400,
        'DOCUMENT_NOT_READY'
      );
    }

    // Check if summary already generated unless ?refresh=true is passed
    if (req.query.refresh !== 'true') {
      const existingSummary = await Summary.findOne({ documentId: document._id });
      if (existingSummary) {
        return successResponse(res, {
          summary: existingSummary.toSafeObject(),
          isCached: true,
        });
      }
    }

    // Generate fresh summary
    const summaryData = await generateStructuredSummary({
      ownerId: req.user.id,
      document,
    });

    const summaryRecord = await Summary.findOneAndUpdate(
      { documentId: document._id },
      {
        ownerId: req.user.id,
        documentId: document._id,
        sections: summaryData.sections,
        citations: summaryData.citations,
        model: summaryData.model,
      },
      { upsert: true, new: true }
    );

    return successResponse(res, {
      summary: summaryRecord.toSafeObject(),
      isCached: false,
    });
  } catch (error) {
    next(error);
  }
}
