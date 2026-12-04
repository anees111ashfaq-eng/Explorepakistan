import { Router } from 'express';
import {
  listDestinations,
  getDestinationBySlug,
} from '../controllers/destinationController.js';

const router = Router();

router.get('/', listDestinations);
router.get('/:slug', getDestinationBySlug);

export default router;
