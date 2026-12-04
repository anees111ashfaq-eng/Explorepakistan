import { apiRequest } from './apiClient.js';

export async function fetchPackages(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const result = await apiRequest(`/packages${suffix}`);
  return result.data || [];
}
