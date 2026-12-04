import { Inquiry } from '../models/Inquiry.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

/**
 * POST /api/v1/inquiries
 * Stores a custom trip planning inquiry.
 */
export const createInquiry = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    preferredRegions,
    travelMonth,
    durationDays,
    travelersCount,
    message,
  } = req.body;

  const inquiry = await Inquiry.create({
    fullName,
    email,
    preferredRegions: Array.isArray(preferredRegions) ? preferredRegions : [],
    travelMonth: travelMonth || '',
    durationDays: Number(durationDays) || 7,
    travelersCount: Number(travelersCount) || 2,
    message,
  });

  res.status(201).json({
    success: true,
    message: 'Your custom trip inquiry has been received. Our travel specialists will reply shortly.',
    data: inquiry,
  });
});
