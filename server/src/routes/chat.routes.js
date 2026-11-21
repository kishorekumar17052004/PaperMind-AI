import { Router } from 'express';
import {
  askQuestion,
  listConversations,
  getConversationById,
  deleteConversation,
} from '../controllers/chat.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Protect all chat routes
router.use(requireAuth);

router.post('/ask', askQuestion);
router.get('/', listConversations);
router.get('/:id', getConversationById);
router.delete('/:id', deleteConversation);

export default router;
