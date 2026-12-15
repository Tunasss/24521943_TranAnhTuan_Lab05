import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function getFirebaseAuth() {
  if (getApps().length === 0) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    initializeApp(projectId ? { projectId } : undefined);
  }
  return getAuth();
}

export function createVerifyFirebaseToken(tokenVerifier) {
  return async function verifyFirebaseToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: missing Bearer token.' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: empty Bearer token.' });
    }

    try {
      const verifier = tokenVerifier || ((t) => getFirebaseAuth().verifyIdToken(t));
      const decoded = await verifier(token);
      if (!decoded || typeof decoded.uid !== 'string') {
        return res.status(401).json({ error: 'Unauthorized: invalid token.' });
      }

      req.user = {
        uid: decoded.uid,
        name: decoded.name || decoded.email || 'Authenticated User',
        role: typeof decoded.role === 'string' ? decoded.role : 'member',
      };
      return next();
    } catch {
      // Never leak internal verification error messages to client
      return res.status(401).json({ error: 'Unauthorized: invalid or expired token.' });
    }
  };
}

export const verifyFirebaseToken = createVerifyFirebaseToken();
export default verifyFirebaseToken;
