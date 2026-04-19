import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, GoogleAuthProvider, GithubAuthProvider, signInWithPopup, AuthProvider } from 'firebase/auth';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getMessaging } from 'firebase/messaging';
import { getFunctions } from 'firebase/functions';
import firebaseConfig from '../../firebase-applet-config.json';

const isFirebaseConfigured = !!firebaseConfig.apiKey;

const app = isFirebaseConfigured ? (getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]) : null;

export const auth = app ? getAuth(app) : null as any;

// Use initializeFirestore to set settings like long polling
// CRITICAL: We MUST use the firestoreDatabaseId from the config
export const db = app ? initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, (firebaseConfig as any).firestoreDatabaseId || '(default)') : null as any;

export const rtdb = (app && (firebaseConfig as any).databaseURL) ? getDatabase(app) : null as any;
export const functions = app ? getFunctions(app) : null as any;

// Validate Connection to Firestore
import { doc, getDocFromCache, getDocFromServer } from 'firebase/firestore';

async function testConnection() {
  if (!db) return;
  try {
    // Attempt to fetch a publicly readable doc to verify connection
    // We use waitTimes/connection_check which is allowed by rules
    await getDocFromServer(doc(db, 'waitTimes', 'connection_check'));
    console.log("Firestore connection verified.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client appears to be offline.");
    } else {
      console.warn("Firestore connection check failed (expected if DB is empty or rules restrict access):", error);
    }
  }
}
testConnection();

// Messaging might not be supported in all browsers
export let messaging: any = null;
if (app) {
  try {
    messaging = getMessaging(app);
  } catch (e) {
    console.warn('Firebase Messaging not supported', e);
  }
}

export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();

export const loginAnonymously = async () => {
  if (!auth) {
    console.warn("Firebase Auth is not initialized. Check your API keys.");
    return;
  }
  
  try {
    // Wait for auth state to initialize
    await auth.authStateReady();
    
    if (auth.currentUser) {
      // User is already signed in (anonymously or otherwise)
      return;
    }
    
    await signInAnonymously(auth);
  } catch (error: any) {
    if (error.code === 'auth/network-request-failed') {
      console.warn("Network request failed during anonymous sign-in. This is common in preview environments or if third-party cookies are blocked. The app will continue in offline/guest mode.");
    } else if (error.message?.includes('signup-are-blocked') || error.code === 'auth/admin-restricted-operation') {
      const msg = "Note: Firebase Anonymous sign-in is disabled. Please go to your Firebase Console > Build > Authentication > Sign-in method and ENABLE the 'Anonymous' provider.";
      console.warn(msg);
      // We allow the app to function in guest mode
    } else {
      console.error("Error signing in anonymously", error);
    }
  }
};

export const signInWithProvider = async (provider: AuthProvider) => {
  if (!auth) {
    console.warn("Firebase Auth is not initialized. Check your API keys.");
    return;
  }
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with provider", error);
    throw error;
  }
};

export const signInWithGoogle = () => signInWithProvider(googleProvider);
export const signInWithGithub = () => signInWithProvider(githubProvider);
