import appletConfig from '../../firebase-applet-config.json';

/**
 * Safe Firebase configuration resolver for Ambient OS.
 * Reads from firebase-applet-config.json or environment variables (VITE_FIREBASE_*)
 * when available, falling back to safe local demo placeholders so offline/Suno catalog
 * mode builds and runs seamlessly.
 */
const env = (typeof import.meta !== 'undefined' && (import.meta as any).env) || process.env || {};

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || (appletConfig as any)?.apiKey || 'AIzaSyDemoLocalAmbientOSPlaceholderKey000',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || (appletConfig as any)?.authDomain || 'ambient-os-local.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || (appletConfig as any)?.projectId || 'ambient-os-local',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || (appletConfig as any)?.storageBucket || 'ambient-os-local.appspot.com',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || (appletConfig as any)?.messagingSenderId || '000000000000',
  appId: env.VITE_FIREBASE_APP_ID || (appletConfig as any)?.appId || '1:000000000000:web:0000000000000000',
  firestoreDatabaseId: env.VITE_FIREBASE_DATABASE_ID || (appletConfig as any)?.firestoreDatabaseId || '(default)',
};

export default firebaseConfig;
