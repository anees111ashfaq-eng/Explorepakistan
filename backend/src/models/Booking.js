import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
    },
    destinationSlug: {
      type: String,
      required: true,
      trim: true,
    },
    destinationName: {
      type: String,
      required: true,
      trim: true,
    },
    packageId: {
      type: String,
      required: true,
      trim: true,
    },
    packageTitle: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: [true, 'Traveler name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    travelers: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    preferredStartDate: {
      type: Date,
      required: true,
    },
    totalPriceUsd: {
      type: Number,
      required: true,
      min: 0,
    },
    specialRequests: {
      type: String,
      default: '',
      trim: true,
    },
    adminNotes: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

export const Booking = mongoose.model('Booking', bookingSchema);
