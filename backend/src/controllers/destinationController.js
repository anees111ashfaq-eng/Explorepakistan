import mongoose from 'mongoose';
import { Destination } from '../models/Destination.js';
import { TourPackage } from '../models/TourPackage.js';
import { Review } from '../models/Review.js';
import { Hotel } from '../models/Hotel.js';
import {
  SEED_DESTINATIONS,
  SEED_PACKAGES,
  SEED_REVIEWS,
  SEED_HOTELS,
} from '../seed/seedData.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

/**
 * GET /api/v1/destinations
 * Supports filtering by region, category, difficulty, featured, and search query.
 */
export const listDestinations = asyncHandler(async (req, res) => {
  const { region, category, difficulty, featured, search } = req.query;

  if (isDbReady()) {
    const filter = {};
    if (region && region !== 'All') filter.region = region;
    if (category && category !== 'All') filter.category = category;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (featured === 'true') filter.featured = true;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { tagline: regex },
        { region: regex },
        { category: regex },
        { description: regex },
      ];
    }

    const destinations = await Destination.find(filter).sort({ featured: -1, rating: -1, name: 1 });
    return res.status(200).json({
      success: true,
      source: 'mongodb',
      count: destinations.length,
      data: destinations,
    });
  }

  let results = [...SEED_DESTINATIONS];
  if (region && region !== 'All') results = results.filter((d) => d.region === region);
  if (category && category !== 'All') results = results.filter((d) => d.category === category);
  if (difficulty && difficulty !== 'All') results = results.filter((d) => d.difficulty === difficulty);
  if (featured === 'true') results = results.filter((d) => d.featured);
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    results = results.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
    );
  }

  return res.status(200).json({
    success: true,
    source: 'structured-catalog',
    count: results.length,
    data: results,
  });
});

/**
 * GET /api/v1/destinations/:slug
 * Returns destination details, related packages, regional hotels, and reviews.
 */
export const getDestinationBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  if (isDbReady()) {
    const destination = await Destination.findOne({ slug });
    if (!destination) {
      throw new ApiError(404, `Destination '${slug}' not found`);
    }

    const [packages, reviews, hotels] = await Promise.all([
      TourPackage.find({ destinationSlug: slug }).sort({ priceUsd: 1 }),
      Review.find({ destinationSlug: slug }).sort({ createdAt: -1 }),
      Hotel.find({ region: destination.region }).sort({ rating: -1 }).limit(3),
    ]);

    return res.status(200).json({
      success: true,
      source: 'mongodb',
      data: { destination, packages, reviews, hotels },
    });
  }

  const destination = SEED_DESTINATIONS.find((d) => d.slug === slug);
  if (!destination) {
    throw new ApiError(404, `Destination '${slug}' not found`);
  }

  const packages = SEED_PACKAGES.filter((p) => p.destinationSlug === slug);
  const reviews = SEED_REVIEWS.filter((r) => r.destinationSlug === slug);
  const hotels = SEED_HOTELS.filter((h) => h.region === destination.region).slice(0, 3);

  return res.status(200).json({
    success: true,
    source: 'structured-catalog',
    data: { destination, packages, reviews, hotels },
  });
});
