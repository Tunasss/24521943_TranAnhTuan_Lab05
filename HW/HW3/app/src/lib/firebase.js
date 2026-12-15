import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let authInstance = null;
const googleProvider = new GoogleAuthProvider();

function getAuthInstance() {
  if (!isFirebaseConfigured) {
    return null;
  }
  if (!authInstance) {
    const app = initializeApp(firebaseConfig);
    authInstance = getAuth(app);
  }
  return authInstance;
}

export function subscribeAuthState(callback) {
  const auth = getAuthInstance();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  const auth = getAuthInstance();
  if (!auth) {
    throw new Error(
      'Firebase client environment variables are not configured. Set VITE_FIREBASE_* in .env.'
    );
  }
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  const auth = getAuthInstance();
  if (!auth) {
    return;
  }
  await signOut(auth);
}
