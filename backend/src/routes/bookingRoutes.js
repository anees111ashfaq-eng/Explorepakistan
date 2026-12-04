import { Router } from 'express';
import {
  createBooking,
  getBookingByReference,
  listBookingsAdmin,
  updateBookingStatusAdmin,
  deleteBookingAdmin,
} from '../controllers/bookingController.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = Router();

// Public visitor endpoints
router.post(
  '/',
  requireDatabase,
  requireFields(['packageId', 'fullName', 'email', 'phone', 'travelers', 'preferredStartDate']),
  createBooking
);
router.get('/reference/:reference', requireDatabase, getBookingByReference);

// Administrator booking management endpoints
router.get('/', requireAdmin, requireDatabase, listBookingsAdmin);
router.patch('/:id/status', requireAdmin, requireDatabase, updateBookingStatusAdmin);
router.delete('/:id', requireAdmin, requireDatabase, deleteBookingAdmin);

// Backward-compatible reference lookup
router.get('/:reference', requireDatabase, getBookingByReference);

export default router;
