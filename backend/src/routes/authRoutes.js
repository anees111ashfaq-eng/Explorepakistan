import { Router } from 'express';
import { login, getCurrentUser } from '../controllers/authController.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();
const loginLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 15 });

router.use(requireDatabase);
router.post('/login', loginLimiter, login);
router.get('/me', authenticate, getCurrentUser);

export default router;
