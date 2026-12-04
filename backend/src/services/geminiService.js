import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let cachedClient = null;
let verifiedWorkingModel = null;

const FALLBACK_MODELS = [
  'gemini-2.5-pro',
  'gemini-3-flash-preview',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
];

function isPlaceholderKey(key) {
  return !key || key === 'your_gemini_api_key_here' || key.length < 15;
}

/**
 * Returns a configured GoogleGenAI client using GEMINI_API_KEY from backend .env.
 * Never returns mock responses when the key is missing.
 */
function getGeminiClient() {
  if (isPlaceholderKey(env.geminiApiKey)) {
    throw new ApiError(
      503,
      'GEMINI_API_KEY is missing or invalid in backend/.env. Add a valid Google AI Studio API key to enable AI features.'
    );
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey: env.geminiApiKey,
      httpOptions: { timeout: 35000 },
    });
  }

  return cachedClient;
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  const jsonSlice = start !== -1 && end !== -1 ? cleaned.slice(start, end + 1) : cleaned;
  return JSON.parse(jsonSlice);
}

function getCandidateModels() {
  const ordered = [
    verifiedWorkingModel,
    env.geminiModel,
    ...FALLBACK_MODELS,
  ].filter(Boolean);
  return [...new Set(ordered)];
}

function isRetryableModelError(error) {
  const status = Number(error?.status || error?.statusCode || 0);
  const msg = String(error?.message || '');
  return (
    status === 404 ||
    status === 429 ||
    status === 503 ||
    /not found|no longer available|quota|high demand|unavailable/i.test(msg)
  );
}

/**
 * Runs a Gemini operation against candidate models, caching the first model
 * verified to work on this API account (e.g., gemini-2.5-pro if entitled, or gemini-3-flash-preview).
 */
async function executeWithVerifiedModel(operation) {
  const candidates = getCandidateModels();
  let lastError = null;

  for (const modelId of candidates) {
    try {
      const result = await operation(modelId);
      verifiedWorkingModel = modelId;
      return { result, model: modelId };
    } catch (error) {
      lastError = error;
      if (!isRetryableModelError(error)) {
        throw mapGeminiError(error);
      }
    }
  }

  throw mapGeminiError(lastError);
}

/**
 * Normalizes errors thrown by the Google Gen AI SDK without leaking API keys.
 */
function mapGeminiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  const rawMessage = String(error?.message || 'Gemini API request failed');
  const status = Number(error?.status || error?.statusCode || 502);

  if (status === 401 || status === 403 || /api key/i.test(rawMessage)) {
    return new ApiError(
      502,
      'Gemini API authentication failed. Verify GEMINI_API_KEY in backend/.env.'
    );
  }

  if (status === 429 || /quota|rate limit/i.test(rawMessage)) {
    return new ApiError(
      429,
      'Gemini API rate limit or quota exceeded. Please retry shortly.'
    );
  }

  if (status === 404 || /not found/i.test(rawMessage)) {
    return new ApiError(
      502,
      `No compatible Gemini model was found for this API account.`
    );
  }

  return new ApiError(502, `Gemini service error: ${rawMessage}`);
}

/**
 * Multi-turn conversational travel assistant grounded with Explore Pakistan destination catalog.
 */
export async function chatWithTravelAssistant({
  message,
  history = [],
  destinationCatalog = [],
}) {
  const ai = getGeminiClient();

  const catalogSummary = destinationCatalog
    .map(
      (d) =>
        `- ${d.name} (${d.region}, ${d.category}, best: ${d.bestSeason}, mid-budget: ~$${d.estimatedBudget?.midRangePerDayUsd || 140}/day): ${d.tagline}`
    )
    .join('\n');

  const systemInstruction = [
    'You are the official AI Travel Concierge for "Explore Pakistan".',
    'Assist travelers with tourism guidance, destination recommendations, day-by-day trip itineraries, realistic USD/PKR budget planning, activity suggestions, and travel safety/permit tips across Pakistan.',
    'Provide accurate seasonal guidance (mountain passes open mostly May–October; Lahore, Islamabad & Makran coast shine October–March), realistic driving times, altitude precautions, and cultural etiquette.',
    'Keep responses well-structured, practical, and welcoming.',
    catalogSummary ? `Curated destinations in our platform database:\n${catalogSummary}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const formattedHistory = history.slice(-16).map((item) => ({
    role: item.role,
    parts: [{ text: item.text }],
  }));

  const { result: response, model } = await executeWithVerifiedModel(async (modelId) => {
    const chat = ai.chats.create({
      model: modelId,
      history: formattedHistory,
      config: {
        systemInstruction,
        temperature: 0.65,
      },
    });
    return chat.sendMessage({ message });
  });

  const reply = response?.text?.trim();
  if (!reply) {
    throw new ApiError(502, 'Gemini API returned an empty response.');
  }

  return { reply, model };
}

/**
 * Generates a structured JSON day-by-day Pakistan itinerary using Gemini structured outputs.
 */
export async function generateTravelPlan({
  regions,
  days,
  travelers,
  budgetLevel,
  interests,
  startMonth,
  departureCity,
  destinationCatalog = [],
}) {
  const ai = getGeminiClient();

  const matchingDestinations = destinationCatalog
    .filter((d) => regions.includes(d.region))
    .map((d) => `${d.name} (${d.bestSeason}, ${d.difficulty}, ~${d.estimatedDays} days)`)
    .join('; ');

  const prompt = [
    `Create a realistic ${days}-day travel itinerary in Pakistan for ${travelers} traveler(s).`,
    `Target regions: ${regions.join(', ')}.`,
    `Departure city: ${departureCity}.`,
    `Travel month: ${startMonth}.`,
    `Budget tier: ${budgetLevel}.`,
    `Traveler interests: ${interests.join(', ')}.`,
    matchingDestinations ? `Relevant Explore Pakistan destinations: ${matchingDestinations}.` : '',
    'Ensure driving segments, mountain weather contingencies, and altitude pacing are realistic.',
    'Return ONLY raw valid JSON (no markdown fences) with this exact shape:',
    '{"title":"string","summary":"string","estimatedCostPerPersonUsd":number,"recommendedSeason":"string","packingEssentials":["string"],"safetyAndPermits":["string"],"itinerary":[{"day":number,"title":"string","location":"string","activities":["string"],"staySuggestion":"string","travelNote":"string"}]}',
  ]
    .filter(Boolean)
    .join('\n');

  const { result: response, model } = await executeWithVerifiedModel((modelId) =>
    ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert Pakistan expedition planner. Output ONLY raw valid JSON with no extra commentary.',
        temperature: 0.45,
      },
    })
  );

  const rawText = response?.text?.trim();
  if (!rawText) {
    throw new ApiError(502, 'Gemini API returned an empty travel plan.');
  }

  try {
    const parsedPlan = extractJsonObject(rawText);
    if (!parsedPlan || !Array.isArray(parsedPlan.itinerary)) {
      throw new Error('Missing itinerary array');
    }
    return { plan: parsedPlan, model };
  } catch {
    throw new ApiError(502, 'Gemini API returned malformed JSON for the travel plan.');
  }
}

/**
 * Compares 2-3 Pakistan destinations using real Gemini structured outputs.
 */
export async function compareDestinations({
  destinations,
  travelMonth = 'Summer',
  budgetLevel = 'moderate',
  travelStyle = 'Scenic & Cultural',
  destinationCatalog = [],
}) {
  const ai = getGeminiClient();

  const contextLines = destinationCatalog
    .filter((d) =>
      destinations.some(
        (name) =>
          d.name.toLowerCase().includes(name.toLowerCase()) ||
          name.toLowerCase().includes(d.name.toLowerCase())
      )
    )
    .map(
      (d) =>
        `${d.name} (${d.region}, best: ${d.bestSeason}, mid-range ~$${d.estimatedBudget?.midRangePerDayUsd || 140}/day)`
    )
    .join('; ');

  const prompt = [
    `Compare these Pakistan destinations for a traveler: ${destinations.join(' vs ')}.`,
    `Travel month: ${travelMonth}. Budget tier: ${budgetLevel}. Travel style: ${travelStyle}.`,
    contextLines ? `Catalog context: ${contextLines}.` : '',
    'Provide honest trade-offs, daily USD budgets, accessibility from Islamabad, and top suggested activities.',
    'Return ONLY raw valid JSON (no markdown fences) with this exact shape:',
    '{"overview":"string","winnerSummary":"string","destinations":[{"name":"string","bestFor":"string","estimatedDailyBudgetUsd":number,"accessibility":"string","suggestedActivities":["string"],"pros":["string"],"considerations":["string"]}]}',
  ]
    .filter(Boolean)
    .join('\n');

  const { result: response, model } = await executeWithVerifiedModel((modelId) =>
    ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert Pakistan destination advisor. Output ONLY raw valid JSON with no extra commentary.',
        temperature: 0.45,
      },
    })
  );

  const rawText = response?.text?.trim();
  if (!rawText) {
    throw new ApiError(502, 'Gemini API returned an empty comparison response.');
  }

  try {
    const parsed = extractJsonObject(rawText);
    if (!parsed || !Array.isArray(parsed.destinations)) {
      throw new Error('Missing destinations array');
    }
    return { comparison: parsed, model };
  } catch {
    throw new ApiError(502, 'Gemini API returned malformed JSON for destination comparison.');
  }
}

/**
 * Verifies live Gemini API connectivity with a minimal real API request.
 */
export async function testGeminiConnection() {
  const ai = getGeminiClient();
  const startedAt = Date.now();

  const { result: response, model } = await executeWithVerifiedModel((modelId) =>
    ai.models.generateContent({
      model: modelId,
      contents: 'Reply with exactly: Explore Pakistan Gemini API connected.',
      config: {
        temperature: 0,
      },
    })
  );

  return {
    connected: true,
    model,
    latencyMs: Date.now() - startedAt,
    responseText: (response?.text || '').trim(),
  };
}

export function isGeminiConfigured() {
  return !isPlaceholderKey(env.geminiApiKey);
}

export function getActiveGeminiModel() {
  return verifiedWorkingModel || env.geminiModel;
}
