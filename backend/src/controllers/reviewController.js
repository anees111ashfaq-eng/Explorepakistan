import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { Destination } from '../models/Destination.js';
import { SEED_REVIEWS } from '../seed/seedData.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

/**
 * GET /api/v1/reviews
 */
export const listReviews = asyncHandler(async (req, res) => {
  const { destinationSlug, limit = 12 } = req.query;
  const maxItems = Math.min(Number(limit) || 12, 50);

  if (isDbReady()) {
    const filter = destinationSlug ? { destinationSlug } : {};
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(maxItems);
    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  }

  let results = [...SEED_REVIEWS];
  if (destinationSlug) results = results.filter((r) => r.destinationSlug === destinationSlug);
  results = results.slice(0, maxItems);

  return res.status(200).json({
    success: true,
    count: results.length,
    data: results,
  });
});

/**
 * POST /api/v1/reviews
 */
export const createReview = asyncHandler(async (req, res) => {
  const { destinationSlug, authorName, country, rating, title, comment, visitedMonth } = req.body;

  const destination = await Destination.findOne({ slug: destinationSlug });
  if (!destination) {
    throw new ApiError(404, `Destination '${destinationSlug}' not found`);
  }

  const numericRating = Number(rating);
  if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'Rating must be between 1 and 5');
  }

  const review = await Review.create({
    destinationSlug,
    authorName,
    country: country || 'Pakistan',
    rating: numericRating,
    title,
    comment,
    visitedMonth: visitedMonth || '2026',
  });

  const stats = await Review.aggregate([
    { $match: { destinationSlug } },
    {
      $group: {
        _id: '$destinationSlug',
        avgRating: { $avg: '$rating' },
        total: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    destination.rating = Number(stats[0].avgRating.toFixed(1));
    destination.reviewCount = stats[0].total;
    await destination.save();
  }

  return res.status(201).json({
    success: true,
    message: 'Review submitted successfully',
    data: review,
  });
});
