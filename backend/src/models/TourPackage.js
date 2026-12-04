import mongoose from 'mongoose';
import { DIFFICULTY_LEVELS } from '../constants/regions.js';

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    summary: { type: String, required: true },
  },
  { _id: false }
);

const tourPackageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    destinationSlug: {
      type: String,
      required: true,
      trim: true,
    },
    region: {
      type: String,
      required: true,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
    },
    priceUsd: {
      type: Number,
      required: true,
      min: 0,
    },
    groupSizeMax: {
      type: Number,
      default: 12,
      min: 1,
    },
    difficulty: {
      type: String,
      enum: DIFFICULTY_LEVELS,
      default: 'Moderate',
    },
    departureCity: {
      type: String,
      default: 'Islamabad',
    },
    summary: {
      type: String,
      required: true,
    },
    included: {
      type: [String],
      default: [],
    },
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
    },
    visualTheme: {
      type: String,
      default: 'expedition',
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const TourPackage = mongoose.model('TourPackage', tourPackageSchema);
