import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Destination } from '../models/Destination.js';
import { TourPackage } from '../models/TourPackage.js';
import { Review } from '../models/Review.js';
import { Hotel } from '../models/Hotel.js';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/authTokens.js';
import {
  SEED_DESTINATIONS,
  SEED_PACKAGES,
  SEED_REVIEWS,
  SEED_HOTELS,
} from './seedData.js';

/**
 * Seeds destinations, tour packages, hotels, and reviews only when collections are empty.
 * Pass force = true to reset and re-seed curated collections.
 */
export async function seedDatabase({ force = false } = {}) {
  const destCount = await Destination.countDocuments();
  const pkgCount = await TourPackage.countDocuments();
  const revCount = await Review.countDocuments();
  const hotelCount = await Hotel.countDocuments();

  if (force) {
    await Promise.all([
      Destination.deleteMany({}),
      TourPackage.deleteMany({}),
      Review.deleteMany({}),
      Hotel.deleteMany({}),
    ]);
  }

  let seeded = false;

  if (force || destCount === 0) {
    await Destination.insertMany(SEED_DESTINATIONS);
    seeded = true;
  }

  if (force || pkgCount === 0) {
    await TourPackage.insertMany(SEED_PACKAGES);
    seeded = true;
  }

  if (force || revCount === 0) {
    await Review.insertMany(SEED_REVIEWS);
    seeded = true;
  }

  if (force || hotelCount === 0) {
    await Hotel.insertMany(SEED_HOTELS);
    seeded = true;
  }

  const adminExists = await User.exists({ email: env.adminEmail });
  if (!adminExists) {
    await User.create({
      name: 'Explore Pakistan Admin',
      email: env.adminEmail,
      passwordHash: hashPassword(env.adminPassword),
      role: 'admin',
      active: true,
    });
    seeded = true;
  }

  if (seeded) {
    console.log('[seed] Explore Pakistan database populated with curated travel data.');
  } else {
    console.log('[seed] Database already contains data; skipping seed.');
  }

  return seeded;
}

const isMainModule =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isMainModule) {
  const force = process.argv.includes('--force');
  connectDatabase()
    .then(async (connected) => {
      if (!connected) {
        console.error('[seed] Cannot seed because MongoDB is unreachable.');
        process.exit(1);
      }
      await seedDatabase({ force });
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('[seed] Error:', err);
      process.exit(1);
    });
}
