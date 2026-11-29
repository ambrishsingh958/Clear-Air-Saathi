import { verifySessionToken } from '../utils/security.js';

/**
 * Resolves the authenticated caller ID from Bearer token or x-saathi-user header.
 * Defaults to 'u-me' in local demo mode if no credentials are supplied.
 */
export function resolveCallerId(req) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const verified = verifySessionToken(authHeader.slice(7).trim());
    if (verified?.userId) return verified.userId;
    return null;
  }
  const headerUser = req.headers['x-saathi-user'];
  if (typeof headerUser === 'string' && headerUser.trim()) {
    return headerUser.trim();
  }
  return 'u-me';
}

/** Express middleware that attaches `req.callerId` or returns 401 on invalid tokens. */
export function requireCaller(req, res, next) {
  const callerId = resolveCallerId(req);
  if (!callerId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.callerId = callerId;
  return next();
}
