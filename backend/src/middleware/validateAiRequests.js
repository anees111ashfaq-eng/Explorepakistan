import { ApiError } from '../utils/ApiError.js';

const BUDGET_LEVELS = new Set(['budget', 'moderate', 'luxury']);

export function validateAiChatBody(req, _res, next) {
  const { message, sessionId, history } = req.body || {};

  if (typeof message !== 'string' || message.trim().length === 0) {
    return next(new ApiError(400, 'Field "message" must be a non-empty string.'));
  }

  if (message.trim().length > 2000) {
    return next(new ApiError(400, 'Field "message" must not exceed 2000 characters.'));
  }

  if (sessionId !== undefined && typeof sessionId !== 'string') {
    return next(new ApiError(400, 'Field "sessionId" must be a string when provided.'));
  }

  req.body.message = message.trim();
  if (typeof sessionId === 'string') {
    req.body.sessionId = sessionId.trim();
  }

  if (Array.isArray(history)) {
    req.body.history = history
      .filter(
        (item) =>
          item &&
          (item.role === 'user' || item.role === 'model') &&
          typeof item.text === 'string' &&
          item.text.trim()
      )
      .slice(-16)
      .map((item) => ({ role: item.role, text: item.text.trim().slice(0, 2000) }));
  } else {
    req.body.history = [];
  }

  return next();
}

export function validateAiCompareBody(req, _res, next) {
  const { destinations, travelMonth, budgetLevel = 'moderate', travelStyle } = req.body || {};

  if (!Array.isArray(destinations) || destinations.length < 2 || destinations.length > 3) {
    return next(
      new ApiError(400, 'Select between 2 and 3 destinations in "destinations" to compare.')
    );
  }

  const cleaned = destinations.map((d) => String(d).trim()).filter(Boolean);
  if (cleaned.length < 2) {
    return next(new ApiError(400, 'At least 2 valid destination names are required.'));
  }

  const normalizedBudget = String(budgetLevel).toLowerCase().trim();
  if (!BUDGET_LEVELS.has(normalizedBudget)) {
    return next(new ApiError(400, 'Field "budgetLevel" must be budget, moderate, or luxury.'));
  }

  req.body = {
    destinations: cleaned,
    travelMonth: typeof travelMonth === 'string' && travelMonth.trim() ? travelMonth.trim() : 'Summer',
    budgetLevel: normalizedBudget,
    travelStyle:
      typeof travelStyle === 'string' && travelStyle.trim()
        ? travelStyle.trim()
        : 'Scenic & Cultural',
  };

  return next();
}

export function validateAiPlanBody(req, _res, next) {
  const {
    regions,
    days,
    travelers,
    budgetLevel = 'moderate',
    interests,
    startMonth,
    departureCity,
  } = req.body || {};

  const parsedDays = Number(days ?? 7);
  if (!Number.isInteger(parsedDays) || parsedDays < 1 || parsedDays > 30) {
    return next(new ApiError(400, 'Field "days" must be an integer between 1 and 30.'));
  }

  const parsedTravelers = Number(travelers ?? 2);
  if (!Number.isInteger(parsedTravelers) || parsedTravelers < 1 || parsedTravelers > 20) {
    return next(new ApiError(400, 'Field "travelers" must be an integer between 1 and 20.'));
  }

  const normalizedBudget = String(budgetLevel).toLowerCase().trim();
  if (!BUDGET_LEVELS.has(normalizedBudget)) {
    return next(
      new ApiError(400, 'Field "budgetLevel" must be one of: budget, moderate, luxury.')
    );
  }

  let normalizedRegions = [];
  if (Array.isArray(regions)) {
    normalizedRegions = regions.map((r) => String(r).trim()).filter(Boolean);
  } else if (typeof regions === 'string' && regions.trim()) {
    normalizedRegions = [regions.trim()];
  }

  if (normalizedRegions.length === 0) {
    return next(
      new ApiError(400, 'Provide at least one target region in "regions" (e.g., ["Gilgit-Baltistan"]).')
    );
  }

  req.body = {
    regions: normalizedRegions,
    days: parsedDays,
    travelers: parsedTravelers,
    budgetLevel: normalizedBudget,
    interests: Array.isArray(interests)
      ? interests.map((i) => String(i).trim()).filter(Boolean)
      : typeof interests === 'string' && interests.trim()
        ? interests.split(',').map((i) => i.trim()).filter(Boolean)
        : ['Scenic landscapes', 'Local culture'],
    startMonth: typeof startMonth === 'string' && startMonth.trim() ? startMonth.trim() : 'Flexible',
    departureCity:
      typeof departureCity === 'string' && departureCity.trim()
        ? departureCity.trim()
        : 'Islamabad',
  };

  return next();
}
