import { getDatabaseStatus } from '../config/db.js';
import { env } from '../config/env.js';
import { isGeminiConfigured } from '../services/geminiService.js';

export function getHealth(_req, res) {
  const dbStatus = getDatabaseStatus();
  res.status(200).json({
    success: true,
    service: 'explore-pakistan-api',
    environment: env.nodeEnv,
    database: dbStatus,
    geminiConfigured: isGeminiConfigured(),
    geminiModel: env.geminiModel,
    timestamp: new Date().toISOString(),
  });
}
