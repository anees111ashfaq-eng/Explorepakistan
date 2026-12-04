import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    preferredRegions: {
      type: [String],
      default: [],
    },
    travelMonth: {
      type: String,
      default: '',
    },
    durationDays: {
      type: Number,
      min: 1,
      default: 7,
    },
    travelersCount: {
      type: Number,
      min: 1,
      default: 2,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['new', 'reviewed'],
      default: 'new',
    },
  },
  {
    timestamps: true,
  }
);

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
