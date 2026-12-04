import { verifyAccessToken } from '../utils/authTokens.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Extracts and verifies Bearer JWT token, attaching req.user.
 */
export function authenticate(req, _res, next) {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return next(new ApiError(401, 'Authentication required. Please sign in.'));
  }

  const claims = verifyAccessToken(token);
  if (!claims) {
    return next(new ApiError(401, 'Invalid or expired session token. Please sign in again.'));
  }

  req.user = {
    id: claims.sub,
    email: claims.email,
    name: claims.name,
    role: claims.role,
  };

  return next();
}

/**
 * Role-based authorization guard enforcing allowed user roles on protected routes.
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Forbidden: role '${req.user.role}' does not have permission for this action.`
        )
      );
    }

    return next();
  };
}
