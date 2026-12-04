import dotenv from 'dotenv';

dotenv.config();

/**
 * Validated application environment configuration.
 * Never expose server-only secrets (such as geminiApiKey) in API responses.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/explore_pakistan',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  autoSeed: process.env.AUTO_SEED !== 'false',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3-flash-preview').trim(),
  adminKey: (process.env.ADMIN_KEY || 'explore-admin-2026').trim(),
  jwtSecret: (process.env.JWT_SECRET || 'explore-pakistan-dev-jwt-secret-change-in-prod').trim(),
  jwtExpiresInHours: Number(process.env.JWT_EXPIRES_HOURS) || 12,
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@explorepakistan.travel').trim().toLowerCase(),
  adminPassword: (process.env.ADMIN_PASSWORD || 'Admin@ExplorePK2026').trim(),
};
