/**
 * Firebase Admin, initialised from FIREBASE_SERVICE_ACCOUNT (the service-account JSON, base64-encoded).
 * Returns null when it is not configured, so the server can still start for local work.
 */
let cached;

function getFirebaseAdmin() {
  if (cached !== undefined) return cached;
  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!encoded) {
    cached = null;
    return cached;
  }
  const { initializeApp, cert } = require('firebase-admin/app');
  const { getAuth } = require('firebase-admin/auth');
  const { getFirestore, FieldValue } = require('firebase-admin/firestore');
  const serviceAccount = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
  const app = initializeApp({ credential: cert(serviceAccount) });
  cached = { auth: getAuth(app), db: getFirestore(app), FieldValue };
  return cached;
}

module.exports = { getFirebaseAdmin };
