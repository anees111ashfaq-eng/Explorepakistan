import { Router } from 'express';
import { listReviews, createReview } from '../controllers/reviewController.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', listReviews);
router.post(
  '/',
  requireDatabase,
  requireFields(['destinationSlug', 'authorName', 'rating', 'title', 'comment']),
  createReview
);

export default router;
