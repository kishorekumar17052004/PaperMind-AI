import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/auth.controller.js';
import { registerValidators, loginValidators } from '../validators/auth.validator.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', registerValidators, register);
router.post('/login', loginValidators, login);
router.get('/me', requireAuth, getMe);
router.post('/logout', requireAuth, logout);

export default router;
