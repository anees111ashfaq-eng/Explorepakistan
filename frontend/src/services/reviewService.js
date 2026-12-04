import { apiRequest } from './apiClient.js';

export async function fetchReviews(params = {}) {
  const query = new URLSearchParams();
  if (params.destinationSlug) query.set('destinationSlug', params.destinationSlug);
  if (params.limit) query.set('limit', String(params.limit));
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const result = await apiRequest(`/reviews${suffix}`);
  return result.data || [];
}

export async function submitReview(reviewPayload) {
  const result = await apiRequest('/reviews', {
    method: 'POST',
    body: JSON.stringify(reviewPayload),
  });
  return result.data;
}
