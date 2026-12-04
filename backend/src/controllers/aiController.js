import crypto from 'crypto';
import mongoose from 'mongoose';
import { Destination } from '../models/Destination.js';
import { ChatSession } from '../models/ChatSession.js';
import { TravelPlan } from '../models/TravelPlan.js';
import { SEED_DESTINATIONS } from '../seed/seedData.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.js';
import {
  chatWithTravelAssistant,
  generateTravelPlan,
  compareDestinations,
  isGeminiConfigured,
  getActiveGeminiModel,
  testGeminiConnection,
} from '../services/geminiService.js';

/**
 * GET /api/ai/health (and /api/v1/ai/health)
 */
export const getAiHealth = asyncHandler(async (req, res) => {
  const configured = isGeminiConfigured();

  if (req.query.probe === 'true') {
    const probeResult = await testGeminiConnection();
    return sendSuccess(res, { configured, ...probeResult }, 'Live Gemini API connection verified');
  }

  return sendSuccess(
    res,
    {
      configured,
      model: getActiveGeminiModel(),
    },
    configured
      ? 'Gemini API key is configured'
      : 'GEMINI_API_KEY is not configured in backend/.env'
  );
});

/**
 * POST /api/v1/ai/chat
 * Multi-turn AI chat backed by Google Gemini, grounded in destination catalog.
 */
export const handleAiChat = asyncHandler(async (req, res) => {
  const { message, sessionId: incomingSessionId, history: clientHistory = [] } = req.body;
  const sessionId = incomingSessionId || `chat-${crypto.randomUUID()}`;
  const dbReady = mongoose.connection.readyState === 1;

  let sessionDoc = null;
  let history = clientHistory;
  let destinationCatalog = SEED_DESTINATIONS;

  if (dbReady) {
    const [existingSession, dbDestinations] = await Promise.all([
      ChatSession.findOne({ sessionId }),
      Destination.find({}, 'name region category bestSeason tagline').lean(),
    ]);
    if (existingSession) {
      sessionDoc = existingSession;
      history = existingSession.messages;
    }
    if (dbDestinations.length > 0) {
      destinationCatalog = dbDestinations;
    }
  }

  const { reply, model } = await chatWithTravelAssistant({
    message,
    history,
    destinationCatalog,
  });

  if (dbReady) {
    if (!sessionDoc) {
      sessionDoc = new ChatSession({ sessionId, messages: [] });
    }
    sessionDoc.messages.push({ role: 'user', text: message }, { role: 'model', text: reply });
    await sessionDoc.save();
  }

  return sendSuccess(
    res,
    {
      sessionId,
      reply,
      model,
      persisted: dbReady,
      messageCount: dbReady && sessionDoc ? sessionDoc.messages.length : history.length + 2,
    },
    'AI response generated'
  );
});

/**
 * GET /api/v1/ai/chat/:sessionId
 * Retrieves persisted chat history from MongoDB.
 */
export const getChatSessionHistory = asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return sendSuccess(res, { sessionId: req.params.sessionId, messages: [] }, 'Database offline');
  }

  const session = await ChatSession.findOne({ sessionId: req.params.sessionId });
  if (!session) {
    return sendSuccess(res, { sessionId: req.params.sessionId, messages: [] }, 'New session');
  }

  return sendSuccess(res, session, 'Chat history retrieved');
});

/**
 * POST /api/v1/ai/plan
 * Generates a structured day-by-day Pakistan itinerary via Gemini.
 */
export const handleGenerateTravelPlan = asyncHandler(async (req, res) => {
  const params = req.body;
  const dbReady = mongoose.connection.readyState === 1;

  let destinationCatalog = SEED_DESTINATIONS;
  if (dbReady) {
    const dbDests = await Destination.find(
      {},
      'name region bestSeason difficulty estimatedDays'
    ).lean();
    if (dbDests.length > 0) destinationCatalog = dbDests;
  }

  const { plan, model } = await generateTravelPlan({
    ...params,
    destinationCatalog,
  });

  if (dbReady) {
    const savedPlan = await TravelPlan.create({
      ...plan,
      regions: params.regions,
      days: params.days,
      travelers: params.travelers,
      budgetLevel: params.budgetLevel,
      startMonth: params.startMonth,
      departureCity: params.departureCity,
      modelUsed: model,
    });

    return sendCreated(res, savedPlan, 'Custom AI travel plan generated and saved');
  }

  return sendCreated(
    res,
    {
      ...plan,
      regions: params.regions,
      days: params.days,
      travelers: params.travelers,
      budgetLevel: params.budgetLevel,
      startMonth: params.startMonth,
      departureCity: params.departureCity,
      modelUsed: model,
    },
    'Custom AI travel plan generated'
  );
});

/**
 * POST /api/v1/ai/compare
 * Compares 2-3 Pakistan destinations using Gemini structured outputs.
 */
export const handleCompareDestinations = asyncHandler(async (req, res) => {
  const params = req.body;
  const dbReady = mongoose.connection.readyState === 1;

  let destinationCatalog = SEED_DESTINATIONS;
  if (dbReady) {
    const dbDests = await Destination.find(
      {},
      'name region bestSeason estimatedBudget'
    ).lean();
    if (dbDests.length > 0) destinationCatalog = dbDests;
  }

  const { comparison, model } = await compareDestinations({
    ...params,
    destinationCatalog,
  });

  return sendSuccess(
    res,
    { ...comparison, modelUsed: model },
    'Destination comparison generated'
  );
});

/**
 * GET /api/v1/ai/plans/:id
 */
export const getSavedTravelPlan = asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(503, 'Database connection is not active.');
  }

  const plan = await TravelPlan.findById(req.params.id);
  if (!plan) {
    throw new ApiError(404, 'Saved travel plan not found');
  }

  return sendSuccess(res, plan, 'Travel plan retrieved');
});
