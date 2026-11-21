import mongoose from 'mongoose';
import path from 'path';
import { Document } from '../models/document.model.js';
import { DocumentChunk } from '../models/chunk.model.js';
import { Conversation } from '../models/conversation.model.js';
import { Message } from '../models/message.model.js';
import { Summary } from '../models/summary.model.js';
import { processDocument } from '../services/ingestion.service.js';
import { deleteFile } from '../services/storage.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export async function uploadDocument(req, res, next) {
  try {
    if (!req.file) {
      return errorResponse(res, 'Please provide a valid PDF file in the "file" field', 400, 'FILE_REQUIRED');
    }

    const { originalname, filename, size, mimetype } = req.file;
    const baseTitle = req.body.title || path.parse(originalname).name.replace(/[-_]/g, ' ');

    const document = await Document.create({
      ownerId: req.user.id,
      title: baseTitle,
      originalFilename: originalname,
      storageKey: filename,
      mimeType: mimetype,
      sizeBytes: size,
      status: 'uploaded',
    });

    // Run ingestion
    // For fast responsiveness, we initiate processing and return initial state
    // In background or await if small
    processDocument(document._id).catch((err) => {
      console.error(`[Upload] Background processing error for ${document._id}:`, err);
    });

    return successResponse(
      res,
      {
        document: document.toSafeObject(),
      },
      201
    );
  } catch (error) {
    next(error);
  }
}

export async function listDocuments(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = { ownerId: req.user.id };

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: 'i' };
    }

    const [documents, total] = await Promise.all([
      Document.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Document.countDocuments(query),
    ]);

    return successResponse(res, {
      documents: documents.map((d) => d.toSafeObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getDocumentById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'Invalid document ID format', 400, 'INVALID_ID');
    }

    const document = await Document.findById(id);
    if (!document || document.ownerId.toString() !== req.user.id) {
      return errorResponse(res, 'Document not found or access denied', 404, 'NOT_FOUND');
    }

    return successResponse(res, {
      document: document.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
}

export async function retryProcessing(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'Invalid document ID format', 400, 'INVALID_ID');
    }

    const document = await Document.findById(id);
    if (!document || document.ownerId.toString() !== req.user.id) {
      return errorResponse(res, 'Document not found or access denied', 404, 'NOT_FOUND');
    }

    if (document.status === 'processing') {
      return errorResponse(res, 'Document is already being processed', 409, 'ALREADY_PROCESSING');
    }

    processDocument(document._id).catch((err) => {
      console.error(`[Retry] Error reprocessing ${document._id}:`, err);
    });

    document.status = 'processing';
    await document.save();

    return successResponse(res, {
      document: document.toSafeObject(),
      message: 'Processing restarted',
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteDocument(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'Invalid document ID format', 400, 'INVALID_ID');
    }

    const document = await Document.findById(id).select('+storageKey');
    if (!document || document.ownerId.toString() !== req.user.id) {
      return errorResponse(res, 'Document not found or access denied', 404, 'NOT_FOUND');
    }

    // Step 1: Set status to deleting
    document.status = 'deleting';
    await document.save();

    // Step 2: Delete associated chunks
    await DocumentChunk.deleteMany({ documentId: document._id });

    // Step 3: Delete associated conversations and messages
    const conversations = await Conversation.find({ documentId: document._id });
    const convIds = conversations.map((c) => c._id);
    if (convIds.length > 0) {
      await Message.deleteMany({ conversationId: { $in: convIds } });
      await Conversation.deleteMany({ _id: { $in: convIds } });
    }

    // Step 4: Delete summary
    await Summary.deleteMany({ documentId: document._id });

    // Step 5: Delete physical file
    await deleteFile(document.storageKey);

    // Step 6: Remove document record
    await Document.findByIdAndDelete(document._id);

    return successResponse(res, {
      id: document._id.toString(),
      message: 'Document and all associated data successfully deleted',
    });
  } catch (error) {
    next(error);
  }
}
