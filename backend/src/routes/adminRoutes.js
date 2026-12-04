import { Router } from 'express';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  getAdminAnalytics,
  adminListDestinations,
  adminCreateDestination,
  adminUpdateDestination,
  adminDeleteDestination,
  adminListPackages,
  adminCreatePackage,
  adminUpdatePackage,
  adminDeletePackage,
  adminListHotels,
  adminCreateHotel,
  adminUpdateHotel,
  adminDeleteHotel,
  adminListReviews,
  adminDeleteReview,
} from '../controllers/adminController.js';
import {
  listBookingsAdmin,
  updateBookingStatusAdmin,
  deleteBookingAdmin,
} from '../controllers/bookingController.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin', 'editor'));

// Overview & Analytics
router.get('/analytics', requireDatabase, getAdminAnalytics);

// Destinations Management
router.get('/destinations', requireDatabase, adminListDestinations);
router.post('/destinations', requireDatabase, adminCreateDestination);
router.patch('/destinations/:id', requireDatabase, adminUpdateDestination);
router.delete('/destinations/:id', authorizeRoles('admin'), requireDatabase, adminDeleteDestination);

// Tour Packages Management
router.get('/packages', requireDatabase, adminListPackages);
router.post('/packages', requireDatabase, adminCreatePackage);
router.patch('/packages/:id', requireDatabase, adminUpdatePackage);
router.delete('/packages/:id', authorizeRoles('admin'), requireDatabase, adminDeletePackage);

// Hotels Management
router.get('/hotels', requireDatabase, adminListHotels);
router.post('/hotels', requireDatabase, adminCreateHotel);
router.patch('/hotels/:id', requireDatabase, adminUpdateHotel);
router.delete('/hotels/:id', authorizeRoles('admin'), requireDatabase, adminDeleteHotel);

// Bookings Management
router.get('/bookings', requireDatabase, listBookingsAdmin);
router.patch('/bookings/:id/status', requireDatabase, updateBookingStatusAdmin);
router.delete('/bookings/:id', authorizeRoles('admin'), requireDatabase, deleteBookingAdmin);

// Customer Reviews Moderation
router.get('/reviews', requireDatabase, adminListReviews);
router.delete('/reviews/:id', authorizeRoles('admin'), requireDatabase, adminDeleteReview);

export default router;
