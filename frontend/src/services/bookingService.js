import { apiRequest } from './apiClient.js';

export async function createBooking(bookingPayload) {
  const result = await apiRequest('/bookings', {
    method: 'POST',
    body: JSON.stringify(bookingPayload),
  });
  return result.data;
}

export async function lookupBookingByReference(reference) {
  const result = await apiRequest(`/bookings/reference/${encodeURIComponent(reference.trim())}`);
  return result.data;
}

export async function listBookingsAdmin(adminKey, params = {}) {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.search && params.search.trim()) query.set('search', params.search.trim());
  const suffix = query.toString() ? `?${query.toString()}` : '';

  const result = await apiRequest(`/bookings${suffix}`, {
    headers: { 'x-admin-key': adminKey },
  });
  return result.data;
}

export async function updateBookingStatusAdmin(adminKey, bookingId, status, adminNotes) {
  const result = await apiRequest(`/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: 'PATCH',
    headers: { 'x-admin-key': adminKey },
    body: JSON.stringify({ status, adminNotes }),
  });
  return result.data;
}

export async function deleteBookingAdmin(adminKey, bookingId) {
  const result = await apiRequest(`/bookings/${encodeURIComponent(bookingId)}`, {
    method: 'DELETE',
    headers: { 'x-admin-key': adminKey },
  });
  return result.data;
}
