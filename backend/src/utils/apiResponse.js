/**
 * Standardized JSON response helpers for consistent API envelopes.
 */
export function sendSuccess(res, data, message = 'OK', statusCode = 200, meta = null) {
  const payload = {
    success: true,
    message,
    data,
  };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
}

export function sendCreated(res, data, message = 'Created', meta = null) {
  return sendSuccess(res, data, message, 201, meta);
}
