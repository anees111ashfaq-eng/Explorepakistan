import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    destinationSlug: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    authorName: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
    },
    country: {
      type: String,
      default: 'Pakistan',
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
    },
    visitedMonth: {
      type: String,
      default: 'Summer 2026',
    },
  },
  {
    timestamps: true,
  }
);

export const Review = mongoose.model('Review', reviewSchema);
