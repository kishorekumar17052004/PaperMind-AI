import mongoose from 'mongoose';
import { Conversation } from '../models/conversation.model.js';
import { Message } from '../models/message.model.js';
import { Document } from '../models/document.model.js';
import { answerQuestionWithContext } from '../services/rag.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export async function askQuestion(req, res, next) {
  try {
    const { documentId, conversationId, question } = req.body;

    if (!documentId || !mongoose.Types.ObjectId.isValid(documentId)) {
      return errorResponse(res, 'Valid documentId is required', 400, 'INVALID_DOCUMENT_ID');
    }

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return errorResponse(res, 'Question text cannot be empty', 400, 'EMPTY_QUESTION');
    }

    if (question.length > 2000) {
      return errorResponse(res, 'Question cannot exceed 2000 characters', 400, 'QUESTION_TOO_LONG');
    }

    // Verify document ownership & readiness
    const document = await Document.findById(documentId);
    if (!document || document.ownerId.toString() !== req.user.id) {
      return errorResponse(res, 'Document not found or access denied', 404, 'NOT_FOUND');
    }

    if (document.status !== 'ready') {
      return errorResponse(
        res,
        `Document is not ready for chat. Current status: ${document.status}`,
        400,
        'DOCUMENT_NOT_READY'
      );
    }

    // Resolve or create conversation
    let conversation;
    if (conversationId) {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return errorResponse(res, 'Invalid conversationId format', 400, 'INVALID_CONVERSATION_ID');
      }
      conversation = await Conversation.findById(conversationId);
      if (!conversation || conversation.ownerId.toString() !== req.user.id) {
        return errorResponse(res, 'Conversation not found or access denied', 404, 'NOT_FOUND');
      }
    } else {
      const title = question.length > 60 ? `${question.slice(0, 57)}...` : question;
      conversation = await Conversation.create({
        ownerId: req.user.id,
        documentId: document._id,
        title,
        lastMessageAt: new Date(),
      });
    }

    // Fetch recent messages for multi-turn conversational context
    const priorMessages = await Message.find({ conversationId: conversation._id })
      .sort({ createdAt: -1 })
      .limit(6);
    const history = priorMessages.reverse().map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Save user message
    await Message.create({
      ownerId: req.user.id,
      conversationId: conversation._id,
      documentId: document._id,
      role: 'user',
      content: question.trim(),
    });

    // Execute RAG with multi-turn memory
    const ragResult = await answerQuestionWithContext({
      ownerId: req.user.id,
      document,
      question: question.trim(),
      history,
    });

    // Save assistant response
    const assistantMessage = await Message.create({
      ownerId: req.user.id,
      conversationId: conversation._id,
      documentId: document._id,
      role: 'assistant',
      content: ragResult.answer,
      citations: ragResult.citations,
      model: ragResult.model,
    });

    // Update conversation timestamp
    conversation.lastMessageAt = new Date();
    await conversation.save();

    return successResponse(res, {
      conversationId: conversation._id.toString(),
      message: assistantMessage.toSafeObject(),
      citations: ragResult.citations,
      insufficientEvidence: ragResult.insufficientEvidence,
    });
  } catch (error) {
    next(error);
  }
}

export async function listConversations(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = { ownerId: req.user.id };
    if (req.query.documentId && mongoose.Types.ObjectId.isValid(req.query.documentId)) {
      query.documentId = req.query.documentId;
    }

    const [conversations, total] = await Promise.all([
      Conversation.find(query)
        .populate('documentId', 'title originalFilename pageCount status')
        .sort({ lastMessageAt: -1 })
        .skip(skip)
        .limit(limit),
      Conversation.countDocuments(query),
    ]);

    const formatted = conversations.map((c) => {
      const docObj = c.documentId && typeof c.documentId === 'object' && c.documentId.title;
      return {
        id: c._id.toString(),
        ownerId: c.ownerId.toString(),
        documentId: docObj ? c.documentId._id.toString() : (c.documentId ? c.documentId.toString() : null),
        documentTitle: docObj ? c.documentId.title : 'Document Unlinked',
        documentOriginalFilename: docObj ? c.documentId.originalFilename : null,
        title: c.title,
        lastMessageAt: c.lastMessageAt,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      };
    });

    return successResponse(res, {
      conversations: formatted,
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

export async function getConversationById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'Invalid conversation ID format', 400, 'INVALID_ID');
    }

    const conversation = await Conversation.findById(id);
    if (!conversation || conversation.ownerId.toString() !== req.user.id) {
      return errorResponse(res, 'Conversation not found or access denied', 404, 'NOT_FOUND');
    }

    // Retrieve messages in chronological order
    const messages = await Message.find({ conversationId: conversation._id }).sort({ createdAt: 1 });

    // Optional document info (handles deleted document gracefully)
    let documentInfo = null;
    if (conversation.documentId) {
      const doc = await Document.findById(conversation.documentId);
      if (doc) {
        documentInfo = doc.toSafeObject();
      }
    }

    return successResponse(res, {
      conversation: conversation.toSafeObject(),
      document: documentInfo,
      messages: messages.map((m) => m.toSafeObject()),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteConversation(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'Invalid conversation ID format', 400, 'INVALID_ID');
    }

    const conversation = await Conversation.findById(id);
    if (!conversation || conversation.ownerId.toString() !== req.user.id) {
      return errorResponse(res, 'Conversation not found or access denied', 404, 'NOT_FOUND');
    }

    await Message.deleteMany({ conversationId: conversation._id });
    await Conversation.findByIdAndDelete(conversation._id);

    return successResponse(res, {
      id: conversation._id.toString(),
      message: 'Conversation deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
