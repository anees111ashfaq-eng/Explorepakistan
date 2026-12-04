import crypto from 'crypto';
import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { TourPackage } from '../models/TourPackage.js';
import { Destination } from '../models/Destination.js';
import { SEED_PACKAGES, SEED_DESTINATIONS } from '../seed/seedData.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = new Set(['pending', 'confirmed', 'cancelled']);

/**
 * POST /api/v1/bookings
 * Validates traveler inputs, resolves destination & tour package, computes total price, and stores in MongoDB.
 */
export const createBooking = asyncHandler(async (req, res) => {
  const {
    destinationSlug,
    packageId,
    fullName,
    email,
    phone,
    travelers,
    preferredStartDate,
    specialRequests,
  } = req.body;

  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    throw new ApiError(400, 'Full name must be at least 2 characters.');
  }
  if (!EMAIL_REGEX.test(String(email || '').trim())) {
    throw new ApiError(400, 'Please provide a valid email address.');
  }
  if (String(phone || '').replace(/\D/g, '').length < 7) {
    throw new ApiError(400, 'Please provide a valid phone number (at least 7 digits).');
  }

  let tourPackage = null;
  if (mongoose.Types.ObjectId.isValid(packageId)) {
    tourPackage = await TourPackage.findById(packageId);
  }
  if (!tourPackage) {
    tourPackage =
      (await TourPackage.findOne({ slug: packageId })) ||
      SEED_PACKAGES.find((p) => p.slug === packageId);
  }
  if (!tourPackage) {
    throw new ApiError(404, 'Selected tour package does not exist.');
  }

  const resolvedDestSlug = destinationSlug || tourPackage.destinationSlug;
  const destinationDoc =
    (await Destination.findOne({ slug: resolvedDestSlug })) ||
    SEED_DESTINATIONS.find((d) => d.slug === resolvedDestSlug);

  if (!destinationDoc) {
    throw new ApiError(404, 'Selected destination does not exist.');
  }

  const travelerCount = Number(travelers);
  if (
    !Number.isInteger(travelerCount) ||
    travelerCount < 1 ||
    travelerCount > tourPackage.groupSizeMax
  ) {
    throw new ApiError(
      400,
      `Number of travelers must be an integer between 1 and ${tourPackage.groupSizeMax} for this package.`
    );
  }

  const startDate = new Date(preferredStartDate);
  if (Number.isNaN(startDate.getTime())) {
    throw new ApiError(400, 'Invalid preferred travel start date.');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (startDate < today) {
    throw new ApiError(400, 'Travel date must be today or in the future.');
  }

  const bookingReference = `EP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const totalPriceUsd = tourPackage.priceUsd * travelerCount;

  const booking = await Booking.create({
    bookingReference,
    destinationSlug: destinationDoc.slug,
    destinationName: destinationDoc.name,
    packageId: String(tourPackage._id || tourPackage.slug),
    packageTitle: tourPackage.title,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    travelers: travelerCount,
    preferredStartDate: startDate,
    totalPriceUsd,
    specialRequests: String(specialRequests || '').trim(),
    status: 'pending',
  });

  return sendCreated(res, booking, 'Booking request submitted successfully');
});

/**
 * GET /api/v1/bookings/:reference
 * Public visitor lookup by booking reference.
 */
export const getBookingByReference = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    bookingReference: req.params.reference.trim().toUpperCase(),
  });

  if (!booking) {
    throw new ApiError(404, `Booking reference '${req.params.reference}' not found.`);
  }

  return sendSuccess(res, booking, 'Booking retrieved');
});

/**
 * GET /api/v1/bookings (Admin)
 * Lists bookings with filtering by status or search text plus summary stats.
 */
export const listBookingsAdmin = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status && status !== 'All' && VALID_STATUSES.has(status)) {
    filter.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { bookingReference: regex },
      { fullName: regex },
      { email: regex },
      { destinationName: regex },
      { packageTitle: regex },
    ];
  }

  const [bookings, allBookings] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1 }),
    Booking.find({}, 'status totalPriceUsd').lean(),
  ]);

  const stats = allBookings.reduce(
    (acc, item) => {
      acc.total += 1;
      acc[item.status] = (acc[item.status] || 0) + 1;
      if (item.status !== 'cancelled') {
        acc.totalRevenueUsd += item.totalPriceUsd || 0;
      }
      return acc;
    },
    { total: 0, pending: 0, confirmed: 0, cancelled: 0, totalRevenueUsd: 0 }
  );

  return sendSuccess(res, { bookings, stats }, 'Bookings retrieved');
});

/**
 * PATCH /api/v1/bookings/:id/status (Admin)
 */
export const updateBookingStatusAdmin = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body || {};

  if (!VALID_STATUSES.has(status)) {
    throw new ApiError(400, 'Status must be one of: pending, confirmed, cancelled.');
  }

  const update = { status };
  if (adminNotes !== undefined) {
    update.adminNotes = String(adminNotes).trim();
  }

  const booking = await Booking.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  return sendSuccess(res, booking, `Booking marked as ${status}`);
});

/**
 * DELETE /api/v1/bookings/:id (Admin)
 */
export const deleteBookingAdmin = asyncHandler(async (req, res) => {
  const deleted = await Booking.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Booking not found.');
  }

  return sendSuccess(res, { id: deleted._id }, 'Booking deleted');
});
