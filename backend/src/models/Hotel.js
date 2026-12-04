import mongoose from 'mongoose';
import { PAKISTAN_REGIONS } from '../constants/regions.js';

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hotel name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    region: {
      type: String,
      required: true,
      enum: PAKISTAN_REGIONS,
    },
    tier: {
      type: String,
      enum: ['Ultra-Luxury', 'Boutique Heritage', 'Alpine Resort'],
      default: 'Alpine Resort',
    },
    pricePerNightUsd: {
      type: Number,
      required: true,
      min: 0,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4.8,
    },
    tagline: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    visualTheme: {
      type: String,
      default: 'luxury-hotel',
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

export const Hotel = mongoose.model('Hotel', hotelSchema);
