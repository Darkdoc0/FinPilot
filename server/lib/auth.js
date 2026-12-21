/**
 * Requires a valid Firebase ID token (`Authorization: Bearer <token>`) and sets req.uid.
 *
 * verifyIdToken: (token) => Promise<{ uid }>, normally firebase-admin's auth.verifyIdToken with
 * revocation checks. When it is null (no service account configured) every request is refused,
 * unless devBypassUid is set, which is only allowed outside production.
 */
function createVerifyAuth({ verifyIdToken, devBypassUid = null, isProduction = false }) {
  if (devBypassUid && isProduction) {
    throw new Error('ALLOW_UNAUTHENTICATED_DEV must not be set in production');
  }

  return async function verifyAuth(req, res, next) {
    if (!verifyIdToken) {
      if (devBypassUid) {
        req.uid = devBypassUid;
        return next();
      }
      return res.status(503).json({ error: 'Sign-in is not available right now' });
    }

    const header = req.get('Authorization') || '';
    const match = /^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(header);
    if (!match) return res.status(401).json({ error: 'Sign in required' });

    try {
      const decoded = await verifyIdToken(match[1]);
      if (!decoded?.uid) return res.status(401).json({ error: 'Sign in required' });
      req.uid = decoded.uid;
      req.authTime = decoded.auth_time;
      return next();
    } catch {
      return res.status(401).json({ error: 'Sign in required' });
    }
  };
}

module.exports = { createVerifyAuth };
