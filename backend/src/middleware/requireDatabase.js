import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

/**
 * Fail fast when MongoDB is unavailable instead of waiting for Mongoose command buffering timeout.
 */
export function requireDatabase(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(
        503,
        'Database connection is not active. Ensure MongoDB is running and MONGODB_URI is configured.'
      )
    );
  }
  return next();
}
