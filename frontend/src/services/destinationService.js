import { apiRequest } from './apiClient.js';

export async function fetchDestinations(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const result = await apiRequest(`/destinations${suffix}`);
  return result.data || [];
}

export async function fetchDestinationBySlug(slug) {
  const result = await apiRequest(`/destinations/${encodeURIComponent(slug)}`);
  return result.data;
}
