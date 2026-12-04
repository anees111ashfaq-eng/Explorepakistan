import mongoose from 'mongoose';
import {
  PAKISTAN_REGIONS,
  DESTINATION_CATEGORIES,
  DIFFICULTY_LEVELS,
} from '../constants/regions.js';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    region: {
      type: String,
      required: true,
      enum: PAKISTAN_REGIONS,
    },
    category: {
      type: String,
      required: true,
      enum: DESTINATION_CATEGORIES,
    },
    tagline: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    altitudeMeters: {
      type: Number,
      default: 0,
    },
    bestSeason: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: DIFFICULTY_LEVELS,
      default: 'Easy',
    },
    estimatedDays: {
      type: Number,
      min: 1,
      default: 3,
    },
    locationInfo: {
      district: { type: String, default: '' },
      nearestAirport: { type: String, default: '' },
      distanceFromIslamabad: { type: String, default: '' },
      accessNote: { type: String, default: '' },
    },
    estimatedBudget: {
      budgetPerDayUsd: { type: Number, default: 65 },
      midRangePerDayUsd: { type: Number, default: 140 },
      luxuryPerDayUsd: { type: Number, default: 280 },
      summary: { type: String, default: '' },
    },
    highlights: {
      type: [String],
      default: [],
    },
    travelTips: {
      type: [String],
      default: [],
    },
    nearbyAttractions: {
      type: [String],
      default: [],
    },
    recommendedHotels: {
      type: [
        {
          name: { type: String, required: true },
          tier: { type: String, default: 'Boutique' },
          approxRateUsd: { type: Number, default: 150 },
        },
      ],
      default: [],
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    visualTheme: {
      type: String,
      default: 'hunza',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.8,
    },
    reviewCount: {
      type: Number,
      min: 0,
      default: 0,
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

destinationSchema.index({ name: 'text', tagline: 'text', description: 'text', region: 'text' });

export const Destination = mongoose.model('Destination', destinationSchema);
