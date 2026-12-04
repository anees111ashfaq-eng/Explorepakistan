import { Router } from 'express';
import { listHotels, getHotelBySlug } from '../controllers/hotelController.js';

const router = Router();

router.get('/', listHotels);
router.get('/:slug', getHotelBySlug);

export default router;
