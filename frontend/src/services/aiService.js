import { apiRequest } from './apiClient.js';

const AI_BASE_URL = '/api/ai';

export async function sendAiChat({ message, sessionId, history }) {
  const result = await apiRequest('/chat', {
    baseUrl: AI_BASE_URL,
    method: 'POST',
    body: JSON.stringify({ message, sessionId, history }),
  });

  if (!result?.data?.reply || typeof result.data.reply !== 'string') {
    throw new Error('Gemini API returned an invalid chat response.');
  }

  return result.data;
}

export async function fetchAiChatHistory(sessionId) {
  const result = await apiRequest(`/chat/${encodeURIComponent(sessionId)}`, {
    baseUrl: AI_BASE_URL,
  });
  return result.data;
}

export async function generateAiTravelPlan(planRequest) {
  const result = await apiRequest('/plan', {
    baseUrl: AI_BASE_URL,
    method: 'POST',
    body: JSON.stringify(planRequest),
  });

  if (!result?.data?.itinerary || !Array.isArray(result.data.itinerary)) {
    throw new Error('Gemini API returned an incomplete travel itinerary.');
  }

  return result.data;
}

export async function compareAiDestinations(compareRequest) {
  const result = await apiRequest('/compare', {
    baseUrl: AI_BASE_URL,
    method: 'POST',
    body: JSON.stringify(compareRequest),
  });

  if (!result?.data?.destinations || !Array.isArray(result.data.destinations)) {
    throw new Error('Gemini API returned an invalid destination comparison.');
  }

  return result.data;
}

export async function checkAiHealth() {
  const result = await apiRequest('/health', {
    baseUrl: AI_BASE_URL,
  });
  return result.data;
}
