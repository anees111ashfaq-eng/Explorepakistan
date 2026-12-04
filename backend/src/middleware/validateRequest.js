import { ApiError } from '../utils/ApiError.js';

/**
 * Validate required string/number fields on req.body before controller execution.
 */
export function requireFields(fields) {
  return (req, _res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || String(value).trim() === '';
    });

    if (missing.length > 0) {
      return next(
        new ApiError(400, 'Missing required fields', {
          missingFields: missing,
        })
      );
    }

    return next();
  };
}
