import { apiRequest } from './apiClient.js';

const TOKEN_STORAGE_KEY = 'explore_pakistan_admin_token';
const USER_STORAGE_KEY = 'explore_pakistan_admin_user';

export function getStoredAdminSession() {
  const token = sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  const rawUser = sessionStorage.getItem(USER_STORAGE_KEY);
  try {
    return {
      token,
      user: rawUser ? JSON.parse(rawUser) : null,
    };
  } catch {
    return { token: '', user: null };
  }
}

export function clearAdminSession() {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
}

function authHeaders() {
  const { token } = getStoredAdminSession();
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function loginAdmin({ email, password }) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const { token, user } = res.data;
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return res.data;
}

export async function fetchCurrentAdmin() {
  const res = await apiRequest('/auth/me', {
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchAdminAnalytics() {
  const res = await apiRequest('/admin/analytics', {
    headers: authHeaders(),
  });
  return res.data;
}

/* Destinations */
export async function adminGetDestinations() {
  const res = await apiRequest('/admin/destinations', { headers: authHeaders() });
  return res.data;
}

export async function adminCreateDestination(payload) {
  const res = await apiRequest('/admin/destinations', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function adminUpdateDestination(id, payload) {
  const res = await apiRequest(`/admin/destinations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function adminDeleteDestination(id) {
  const res = await apiRequest(`/admin/destinations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return res.data;
}

/* Packages */
export async function adminGetPackages() {
  const res = await apiRequest('/admin/packages', { headers: authHeaders() });
  return res.data;
}

export async function adminCreatePackage(payload) {
  const res = await apiRequest('/admin/packages', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function adminUpdatePackage(id, payload) {
  const res = await apiRequest(`/admin/packages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function adminDeletePackage(id) {
  const res = await apiRequest(`/admin/packages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return res.data;
}

/* Hotels */
export async function adminGetHotels() {
  const res = await apiRequest('/admin/hotels', { headers: authHeaders() });
  return res.data;
}

export async function adminCreateHotel(payload) {
  const res = await apiRequest('/admin/hotels', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function adminUpdateHotel(id, payload) {
  const res = await apiRequest(`/admin/hotels/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function adminDeleteHotel(id) {
  const res = await apiRequest(`/admin/hotels/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return res.data;
}

/* Bookings */
export async function adminGetBookings({ status, search } = {}) {
  const query = new URLSearchParams();
  if (status && status !== 'All') query.set('status', status);
  if (search && search.trim()) query.set('search', search.trim());
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const res = await apiRequest(`/admin/bookings${suffix}`, { headers: authHeaders() });
  return res.data;
}

export async function adminUpdateBookingStatus(id, status) {
  const res = await apiRequest(`/admin/bookings/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });
  return res.data;
}

export async function adminDeleteBooking(id) {
  const res = await apiRequest(`/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return res.data;
}

/* Reviews */
export async function adminGetReviews(destinationSlug = 'All') {
  const suffix =
    destinationSlug && destinationSlug !== 'All'
      ? `?destinationSlug=${encodeURIComponent(destinationSlug)}`
      : '';
  const res = await apiRequest(`/admin/reviews${suffix}`, { headers: authHeaders() });
  return res.data;
}

export async function adminDeleteReview(id) {
  const res = await apiRequest(`/admin/reviews/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return res.data;
}
