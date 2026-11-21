import { Router } from 'express';
import {
  uploadDocument,
  listDocuments,
  getDocumentById,
  retryProcessing,
  deleteDocument,
} from '../controllers/document.controller.js';
import { generateDocumentSummary } from '../controllers/summary.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { uploadPdf } from '../middleware/upload.middleware.js';

const router = Router();

// Protect all document routes
router.use(requireAuth);

router.post('/upload', uploadPdf, uploadDocument);
router.get('/', listDocuments);
router.get('/:id', getDocumentById);
router.post('/:id/retry', retryProcessing);
router.delete('/:id', deleteDocument);

// Summary endpoint
router.post('/:id/summary', generateDocumentSummary);

export default router;
