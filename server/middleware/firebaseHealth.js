const { db, firebaseClientReady } = require('../config/firebase');

const MSG_FIRESTORE =
  'Database is not available. Configure all FIREBASE_* web client variables in .env (see .env.example).';
const MSG_CLIENT =
  'Authentication is not available. Configure all FIREBASE_* web client variables in .env (see .env.example).';

/**
 * Use on routes that need Firestore (public or protected).
 */
function ensureFirestore(req, res, next) {
  if (!db) {
    return res.status(503).json({
      error: MSG_FIRESTORE,
      code: 'FIREBASE_NOT_CONFIGURED'
    });
  }
  next();
}

/**
 * Use on routes that need the Firebase client Auth SDK (login, signup, etc.).
 */
function ensureFirebaseClient(req, res, next) {
  if (!firebaseClientReady) {
    return res.status(503).json({
      error: MSG_CLIENT,
      code: 'FIREBASE_NOT_CONFIGURED'
    });
  }
  next();
}

module.exports = { ensureFirestore, ensureFirebaseClient };
