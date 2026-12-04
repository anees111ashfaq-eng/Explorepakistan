import { Router } from 'express';
import {
  getAiHealth,
  handleAiChat,
  getChatSessionHistory,
  handleGenerateTravelPlan,
  handleCompareDestinations,
  getSavedTravelPlan,
} from '../controllers/aiController.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import {
  validateAiChatBody,
  validateAiPlanBody,
  validateAiCompareBody,
} from '../middleware/validateAiRequests.js';

const router = Router();
const aiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });

router.get('/health', getAiHealth);
router.post('/chat', aiRateLimiter, validateAiChatBody, handleAiChat);
router.get('/chat/:sessionId', getChatSessionHistory);
router.post('/plan', aiRateLimiter, validateAiPlanBody, handleGenerateTravelPlan);
router.post('/compare', aiRateLimiter, validateAiCompareBody, handleCompareDestinations);
router.get('/plans/:id', getSavedTravelPlan);

export default router;
