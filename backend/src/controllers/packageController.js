import mongoose from 'mongoose';
import { TourPackage } from '../models/TourPackage.js';
import { SEED_PACKAGES } from '../seed/seedData.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

/**
 * GET /api/v1/packages
 * Supports filtering by region, difficulty, featured, and destinationSlug.
 */
export const listPackages = asyncHandler(async (req, res) => {
  const { region, difficulty, featured, destinationSlug } = req.query;

  if (isDbReady()) {
    const filter = {};
    if (region && region !== 'All') filter.region = region;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (featured === 'true') filter.featured = true;
    if (destinationSlug) filter.destinationSlug = destinationSlug;

    const packages = await TourPackage.find(filter).sort({ featured: -1, priceUsd: 1 });
    return res.status(200).json({
      success: true,
      count: packages.length,
      data: packages,
    });
  }

  let results = [...SEED_PACKAGES];
  if (region && region !== 'All') results = results.filter((p) => p.region === region);
  if (difficulty && difficulty !== 'All') results = results.filter((p) => p.difficulty === difficulty);
  if (featured === 'true') results = results.filter((p) => p.featured);
  if (destinationSlug) results = results.filter((p) => p.destinationSlug === destinationSlug);

  return res.status(200).json({
    success: true,
    count: results.length,
    data: results,
  });
});

/**
 * GET /api/v1/packages/:slug
 */
export const getPackageBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  if (isDbReady()) {
    const tourPackage = await TourPackage.findOne({ slug });
    if (!tourPackage) {
      throw new ApiError(404, `Tour package '${slug}' not found`);
    }
    return res.status(200).json({ success: true, data: tourPackage });
  }

  const tourPackage = SEED_PACKAGES.find((p) => p.slug === slug);
  if (!tourPackage) {
    throw new ApiError(404, `Tour package '${slug}' not found`);
  }

  return res.status(200).json({ success: true, data: tourPackage });
});
