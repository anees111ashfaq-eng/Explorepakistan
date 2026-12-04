import mongoose from 'mongoose';

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    location: { type: String, required: true },
    activities: { type: [String], default: [] },
    staySuggestion: { type: String, default: '' },
    travelNote: { type: String, default: '' },
  },
  { _id: false }
);

const travelPlanSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    summary: { type: String, required: true },
    regions: { type: [String], required: true },
    days: { type: Number, required: true },
    travelers: { type: Number, required: true },
    budgetLevel: {
      type: String,
      enum: ['budget', 'moderate', 'luxury'],
      required: true,
    },
    startMonth: { type: String, default: 'Flexible' },
    departureCity: { type: String, default: 'Islamabad' },
    estimatedCostPerPersonUsd: { type: Number, default: 0 },
    recommendedSeason: { type: String, default: '' },
    packingEssentials: { type: [String], default: [] },
    safetyAndPermits: { type: [String], default: [] },
    itinerary: { type: [itineraryDaySchema], default: [] },
    modelUsed: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

export const TravelPlan = mongoose.model('TravelPlan', travelPlanSchema);
