import { env } from '../config/env.js';
import { verifyAccessToken } from '../utils/authTokens.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Verifies administrator access via Bearer JWT (admin role) or x-admin-key header.
 */
export function requireAdmin(req, _res, next) {
  const authHeader = String(req.headers.authorization || '');
  if (authHeader.startsWith('Bearer ')) {
    const claims = verifyAccessToken(authHeader.slice(7).trim());
    if (claims && claims.role === 'admin') {
      req.user = {
        id: claims.sub,
        email: claims.email,
        name: claims.name,
        role: claims.role,
      };
      return next();
    }
  }

  const providedKey = String(req.headers['x-admin-key'] || '').trim();
  if (providedKey && providedKey === env.adminKey) {
    req.user = { id: 'key-admin', email: env.adminEmail, name: 'Administrator', role: 'admin' };
    return next();
  }

  return next(new ApiError(401, 'Unauthorized: administrator authentication required.'));
}
