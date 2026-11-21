import { verifyToken } from '../utils/token.js';
import { errorResponse } from '../utils/response.js';
import { User } from '../models/user.model.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Authentication required. Please provide a valid Bearer token.', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded || !decoded.userId) {
      return errorResponse(res, 'Invalid or expired authentication token.', 401, 'INVALID_TOKEN');
    }

    // Attach basic user context to request
    req.user = {
      id: decoded.userId,
      _id: decoded.userId,
      email: decoded.email,
    };

    // If database connection is active, verify active user record
    if (User.db.readyState === 1) {
      const user = await User.findById(decoded.userId);
      if (!user) {
        return errorResponse(res, 'User account no longer exists.', 401, 'USER_NOT_FOUND');
      }
      req.currentUser = user;
    }

    next();
  } catch (error) {
    return errorResponse(res, 'Authentication failed.', 401, 'AUTH_ERROR');
  }
}

/**
 * Ensures that the authenticated user owns the resource or aborts
 */
export function ensureOwnership(req, res, resourceOwnerId) {
  const currentUserId = req.user?.id || req.user?._id;
  if (!currentUserId || currentUserId.toString() !== resourceOwnerId.toString()) {
    errorResponse(res, 'Access denied. You do not have permission to access this resource.', 403, 'FORBIDDEN');
    return false;
  }
  return true;
}
