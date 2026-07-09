import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import config from '../../firebase-applet-config.json';

// Initialize Firebase with the static applet config
const firebaseApp = initializeApp({
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId
});

let initializedDb: any;
try {
  // Try to use getFirestore first, as it is idempotent and safe against repeated initializations
  initializedDb = getFirestore(
    firebaseApp, 
    config.firestoreDatabaseId || '(default)'
  );
} catch (e: any) {
  try {
    // If that fails, let's try initializeFirestore
    initializedDb = initializeFirestore(
      firebaseApp, 
      {}, 
      config.firestoreDatabaseId || '(default)'
    );
  } catch (initErr: any) {
    if (initErr?.message?.includes('already been initialized') || initErr?.code === 'failed-precondition') {
      try {
        initializedDb = getFirestore(firebaseApp);
      } catch (getErr) {
        console.warn("Firebase Firestore failed to fallback using getFirestore:", getErr);
        initializedDb = {
          _databaseId: config.firestoreDatabaseId || '(default)',
          type: 'mock'
        } as any;
      }
    } else {
      console.warn("Firebase Firestore failed to initialize due to sandbox or storage restrictions. Using safe fallback.", initErr);
      initializedDb = {
        _databaseId: config.firestoreDatabaseId || '(default)',
        type: 'mock'
      } as any;
    }
  }
}

export const db = initializedDb;

let initializedAuth: any;
try {
  initializedAuth = getAuth(firebaseApp);
} catch (e) {
  console.warn("Firebase Auth failed to initialize due to browser storage bounds or sandboxed iframe restriction:", e);
  initializedAuth = {
    isFallback: true,
    onAuthStateChanged: (cb: any) => {
      // Instantly trigger with null so App falls back to Guest session
      setTimeout(() => cb(null), 10);
      return () => {};
    },
    signOut: async () => {}
  } as any;
}

export const auth = initializedAuth;

export default firebaseApp;
