import mongoose from 'mongoose';
import { Hotel } from '../models/Hotel.js';
import { SEED_HOTELS } from '../seed/seedData.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

/**
 * GET /api/v1/hotels
 * Filter luxury stays by region, tier, or featured flag.
 */
export const listHotels = asyncHandler(async (req, res) => {
  const { region, tier, featured } = req.query;

  if (isDbReady()) {
    const filter = {};
    if (region && region !== 'All') filter.region = region;
    if (tier && tier !== 'All') filter.tier = tier;
    if (featured === 'true') filter.featured = true;

    const hotels = await Hotel.find(filter).sort({ featured: -1, rating: -1, pricePerNightUsd: -1 });
    return sendSuccess(res, hotels, 'Hotels retrieved', 200, { count: hotels.length });
  }

  let results = [...SEED_HOTELS];
  if (region && region !== 'All') results = results.filter((h) => h.region === region);
  if (tier && tier !== 'All') results = results.filter((h) => h.tier === tier);
  if (featured === 'true') results = results.filter((h) => h.featured);

  return sendSuccess(res, results, 'Hotels retrieved', 200, { count: results.length });
});

/**
 * GET /api/v1/hotels/:slug
 */
export const getHotelBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  if (isDbReady()) {
    const hotel = await Hotel.findOne({ slug });
    if (!hotel) throw new ApiError(404, `Hotel '${slug}' not found`);
    return sendSuccess(res, hotel, 'Hotel retrieved');
  }

  const hotel = SEED_HOTELS.find((h) => h.slug === slug);
  if (!hotel) throw new ApiError(404, `Hotel '${slug}' not found`);
  return sendSuccess(res, hotel, 'Hotel retrieved');
});
