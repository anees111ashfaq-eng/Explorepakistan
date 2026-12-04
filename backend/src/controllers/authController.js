import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { hashPassword, verifyPassword, signAccessToken } from '../utils/authTokens.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * POST /api/v1/auth/login
 * Authenticates admin/staff users stored in MongoDB and issues a signed JWT.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || typeof password !== 'string' || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  // Ensure default admin account exists in MongoDB if no users have been seeded yet
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create({
      name: 'Explore Pakistan Admin',
      email: env.adminEmail,
      passwordHash: hashPassword(env.adminPassword),
      role: 'admin',
      active: true,
    });
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.active) {
    throw new ApiError(403, 'Account is disabled. Contact a system administrator.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAccessToken({
    sub: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return sendSuccess(
    res,
    {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        lastLoginAt: user.lastLoginAt,
      },
    },
    'Signed in successfully'
  );
});

/**
 * GET /api/v1/auth/me
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('-passwordHash');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }
  return sendSuccess(res, user, 'Authenticated user profile');
});
