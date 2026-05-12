const { initializeApp } = require('firebase/app');
const { getAuth } = require('firebase/auth');
const { getFirestore } = require('firebase/firestore');
const admin = require('firebase-admin');

function readClientConfig() {
  return {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID
  };
}

function isClientConfigComplete(config) {
  return ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'].every(
    (k) => typeof config[k] === 'string' && config[k].trim().length > 0
  );
}

let app = null;
let auth = null;
let db = null;

const clientConfig = readClientConfig();
if (isClientConfigComplete(clientConfig)) {
  try {
    app = initializeApp(clientConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    console.log('✅ Firebase client SDK initialized');
  } catch (err) {
    console.warn('⚠️ Firebase client SDK disabled:', err.message || err);
    app = null;
    auth = null;
    db = null;
  }
} else {
  console.warn(
    '⚠️ Firebase client SDK skipped: set FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, and FIREBASE_APP_ID in .env (see .env.example).'
  );
}

let firebaseAdminReady = false;
try {
  if (process.env.FIREBASE_PROJECT_ID && String(process.env.FIREBASE_PROJECT_ID).trim()) {
    admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID.trim()
    });
    firebaseAdminReady = !!(admin.apps && admin.apps.length > 0);
    console.log('✅ Firebase Admin SDK initialized');
  } else {
    console.warn('⚠️ Firebase Admin skipped: FIREBASE_PROJECT_ID is not set.');
  }
} catch (error) {
  if (error.code === 'app/duplicate-app') {
    firebaseAdminReady = !!(admin.apps && admin.apps.length > 0);
  } else {
    console.error('❌ Firebase Admin initialization error:', error.message || error);
    firebaseAdminReady = false;
  }
}

const firebaseClientReady = !!(app && auth && db);

module.exports = {
  app,
  auth,
  db,
  admin,
  firebaseClientReady,
  firebaseAdminReady,
  /** Same as client bundle: Firestore is only available when the web SDK initialized. */
  firebaseFirestoreReady: firebaseClientReady
};
