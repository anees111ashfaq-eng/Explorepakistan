import { Router } from 'express';
import { createInquiry } from '../controllers/inquiryController.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = Router();

router.use(requireDatabase);
router.post('/', requireFields(['fullName', 'email', 'message']), createInquiry);

export default router;
