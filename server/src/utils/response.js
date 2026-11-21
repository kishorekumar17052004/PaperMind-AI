import crypto from 'crypto';

/**
 * Generate standard API response envelope
 */
export function successResponse(res, data = {}, statusCode = 200, meta = {}) {
  const requestId = res.locals?.requestId || crypto.randomUUID();
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
    requestId,
    ...meta,
  });
}

/**
 * Generate standard API error envelope
 */
export function errorResponse(res, message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
  const requestId = res.locals?.requestId || crypto.randomUUID();
  return res.status(statusCode).json({
    success: false,
    data: null,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
    requestId,
  });
}
