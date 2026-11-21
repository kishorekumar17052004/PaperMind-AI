import crypto from 'crypto';

export function requestIdMiddleware(req, res, next) {
  const reqId = req.headers['x-request-id'] || `req_${crypto.randomBytes(8).toString('hex')}`;
  req.id = reqId;
  res.locals.requestId = reqId;
  res.setHeader('X-Request-Id', reqId);
  next();
}
