const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

/**
 * Lightweight Fetch wrapper that normalizes JSON responses and API error messages.
 */
export async function apiRequest(endpoint, options = {}) {
  const { baseUrl = API_BASE_URL, headers, ...fetchOptions } = options;
  const url = `${baseUrl}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
    ...fetchOptions,
  };

  const response = await fetch(url, config);
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.details || null;
    throw error;
  }

  if (!payload || payload.success === false) {
    throw new Error(payload?.message || 'Invalid API response received from server.');
  }

  return payload;
}
