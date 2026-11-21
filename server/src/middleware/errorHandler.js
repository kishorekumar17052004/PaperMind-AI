import { errorResponse } from '../utils/response.js';

export function notFoundHandler(req, res, next) {
  return errorResponse(res, `Route ${req.method} ${req.originalUrl} not found`, 404, 'NOT_FOUND');
}

export function errorHandler(err, req, res, next) {
  console.error(`[Error] [${req.id || 'NO_REQ_ID'}] ${err.name || 'Error'}: ${err.message}`);

  // Multer errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return errorResponse(res, 'File size exceeds maximum allowed limit', 413, 'FILE_TOO_LARGE');
    }
    return errorResponse(res, `File upload error: ${err.message}`, 400, 'UPLOAD_ERROR');
  }

  // Syntax error in body (malformed JSON)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return errorResponse(res, 'Malformed JSON payload', 400, 'INVALID_JSON');
  }

  // Custom status
  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const errorCode = err.code || (statusCode === 404 ? 'NOT_FOUND' : 'INTERNAL_SERVER_ERROR');
  const safeMessage = statusCode >= 500 ? 'An unexpected server error occurred. Please try again later.' : err.message;

  return errorResponse(res, safeMessage, statusCode, errorCode, err.details || null);
}
