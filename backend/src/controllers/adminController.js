import { Destination } from '../models/Destination.js';
import { TourPackage } from '../models/TourPackage.js';
import { Hotel } from '../models/Hotel.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { Inquiry } from '../models/Inquiry.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.js';

function toSlug(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * GET /api/v1/admin/analytics
 * Aggregates MongoDB counts, revenue, ratings, and regional breakdowns.
 */
export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const [
    destinationsCount,
    packagesCount,
    hotelsCount,
    reviewsCount,
    inquiriesCount,
    bookingSummary,
    bookingsByStatusRaw,
    revenueByDestinationRaw,
    regionsBreakdownRaw,
    avgRatingRaw,
    recentBookings,
    recentReviews,
  ] = await Promise.all([
    Destination.countDocuments(),
    TourPackage.countDocuments(),
    Hotel.countDocuments(),
    Review.countDocuments(),
    Inquiry.countDocuments(),
    Booking.aggregate([
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalRevenueUsd: {
            $sum: { $cond: [{ $ne: ['$status', 'cancelled'] }, '$totalPriceUsd', 0] },
          },
          confirmedRevenueUsd: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, '$totalPriceUsd', 0] },
          },
          totalTravelers: { $sum: '$travelers' },
        },
      },
    ]),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$destinationName',
          bookings: { $sum: 1 },
          revenueUsd: { $sum: '$totalPriceUsd' },
        },
      },
      { $sort: { revenueUsd: -1 } },
      { $limit: 6 },
    ]),
    Destination.aggregate([
      { $group: { _id: '$region', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Review.aggregate([{ $group: { _id: null, avgRating: { $avg: '$rating' } } }]),
    Booking.find().sort({ createdAt: -1 }).limit(5).lean(),
    Review.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const summary = bookingSummary[0] || {
    totalBookings: 0,
    totalRevenueUsd: 0,
    confirmedRevenueUsd: 0,
    totalTravelers: 0,
  };

  const statusMap = { pending: 0, confirmed: 0, cancelled: 0 };
  bookingsByStatusRaw.forEach((row) => {
    statusMap[row._id] = row.count;
  });

  return sendSuccess(
    res,
    {
      counts: {
        destinations: destinationsCount,
        packages: packagesCount,
        hotels: hotelsCount,
        reviews: reviewsCount,
        inquiries: inquiriesCount,
        bookings: summary.totalBookings,
      },
      revenue: {
        activeValueUsd: summary.totalRevenueUsd,
        confirmedRevenueUsd: summary.confirmedRevenueUsd,
        totalTravelers: summary.totalTravelers,
        avgBookingValueUsd:
          summary.totalBookings > 0
            ? Math.round(summary.totalRevenueUsd / summary.totalBookings)
            : 0,
      },
      averageReviewRating: avgRatingRaw[0]?.avgRating
        ? Number(avgRatingRaw[0].avgRating.toFixed(1))
        : 0,
      bookingsByStatus: statusMap,
      revenueByDestination: revenueByDestinationRaw.map((r) => ({
        destination: r._id || 'Unknown',
        bookings: r.bookings,
        revenueUsd: r.revenueUsd,
      })),
      destinationsByRegion: regionsBreakdownRaw.map((r) => ({
        region: r._id,
        count: r.count,
      })),
      recentBookings,
      recentReviews,
    },
    'Admin analytics loaded'
  );
});

/* ---------------- DESTINATIONS CRUD ---------------- */
export const adminListDestinations = asyncHandler(async (_req, res) => {
  const destinations = await Destination.find().sort({ featured: -1, createdAt: -1 });
  return sendSuccess(res, destinations, 'Destinations loaded');
});

export const adminCreateDestination = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const slug = body.slug ? toSlug(body.slug) : toSlug(body.name);
  if (!slug) throw new ApiError(400, 'Destination name is required.');

  const created = await Destination.create({
    ...body,
    slug,
    coordinates: body.coordinates || { lat: 35.5, lng: 74.5 },
  });
  return sendCreated(res, created, 'Destination created');
});

export const adminUpdateDestination = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates._id;
  const updated = await Destination.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Destination not found.');
  return sendSuccess(res, updated, 'Destination updated');
});

export const adminDeleteDestination = asyncHandler(async (req, res) => {
  const deleted = await Destination.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Destination not found.');
  return sendSuccess(res, { id: deleted._id }, 'Destination deleted');
});

/* ---------------- TOUR PACKAGES CRUD ---------------- */
export const adminListPackages = asyncHandler(async (_req, res) => {
  const packages = await TourPackage.find().sort({ featured: -1, createdAt: -1 });
  return sendSuccess(res, packages, 'Tour packages loaded');
});

export const adminCreatePackage = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const slug = body.slug ? toSlug(body.slug) : toSlug(body.title);
  if (!slug) throw new ApiError(400, 'Package title is required.');

  const created = await TourPackage.create({ ...body, slug });
  return sendCreated(res, created, 'Tour package created');
});

export const adminUpdatePackage = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates._id;
  const updated = await TourPackage.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Tour package not found.');
  return sendSuccess(res, updated, 'Tour package updated');
});

export const adminDeletePackage = asyncHandler(async (req, res) => {
  const deleted = await TourPackage.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Tour package not found.');
  return sendSuccess(res, { id: deleted._id }, 'Tour package deleted');
});

/* ---------------- HOTELS CRUD ---------------- */
export const adminListHotels = asyncHandler(async (_req, res) => {
  const hotels = await Hotel.find().sort({ featured: -1, createdAt: -1 });
  return sendSuccess(res, hotels, 'Hotels loaded');
});

export const adminCreateHotel = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const slug = body.slug ? toSlug(body.slug) : toSlug(body.name);
  if (!slug) throw new ApiError(400, 'Hotel name is required.');

  const created = await Hotel.create({ ...body, slug });
  return sendCreated(res, created, 'Hotel created');
});

export const adminUpdateHotel = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates._id;
  const updated = await Hotel.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Hotel not found.');
  return sendSuccess(res, updated, 'Hotel updated');
});

export const adminDeleteHotel = asyncHandler(async (req, res) => {
  const deleted = await Hotel.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Hotel not found.');
  return sendSuccess(res, { id: deleted._id }, 'Hotel deleted');
});

/* ---------------- REVIEWS MODERATION ---------------- */
export const adminListReviews = asyncHandler(async (req, res) => {
  const { destinationSlug } = req.query;
  const filter = destinationSlug && destinationSlug !== 'All' ? { destinationSlug } : {};
  const reviews = await Review.find(filter).sort({ createdAt: -1 });
  return sendSuccess(res, reviews, 'Reviews loaded');
});

export const adminDeleteReview = asyncHandler(async (req, res) => {
  const deleted = await Review.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Review not found.');

  // Recalculate destination rating and reviewCount after moderation deletion
  const stats = await Review.aggregate([
    { $match: { destinationSlug: deleted.destinationSlug } },
    { $group: { _id: '$destinationSlug', avgRating: { $avg: '$rating' }, total: { $sum: 1 } } },
  ]);

  const destination = await Destination.findOne({ slug: deleted.destinationSlug });
  if (destination) {
    destination.rating = stats[0] ? Number(stats[0].avgRating.toFixed(1)) : 4.8;
    destination.reviewCount = stats[0] ? stats[0].total : 0;
    await destination.save();
  }

  return sendSuccess(res, { id: deleted._id }, 'Review deleted');
});
