import { apiRequest } from './apiClient.js';

export async function submitInquiry(inquiryPayload) {
  return apiRequest('/inquiries', {
    method: 'POST',
    body: JSON.stringify(inquiryPayload),
  });
}
