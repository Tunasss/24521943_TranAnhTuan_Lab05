import admin from 'firebase-admin';

export function createVerifyFirebaseToken(verifyIdTokenFn) {
  return async function verifyFirebaseToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing token' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Missing token' });
    }

    try {
      const verifier = verifyIdTokenFn || ((idToken) => admin.auth().verifyIdToken(idToken));
      const decoded = await verifier(token);
      if (!decoded || !decoded.uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      req.user = decoded;
      return next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };
}

export const verifyFirebaseToken = createVerifyFirebaseToken();
