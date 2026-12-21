/**
 * Daily per-user limit on AI calls, counted per India (IST) calendar day.
 * A store has one method: increment(key) => Promise<number> (the count after this call).
 */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** yyyy-mm-dd of the IST day containing `now`. */
function istDay(now = Date.now()) {
  return new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Next IST midnight, as an ISO timestamp. */
function nextIstMidnight(now = Date.now()) {
  const day = istDay(now);
  return new Date(Date.parse(`${day}T00:00:00Z`) - IST_OFFSET_MS + 24 * 60 * 60 * 1000).toISOString();
}

/** For tests and local work without Firestore. Forgets everything on restart. */
function memoryStore() {
  const counts = new Map();
  return {
    async increment(key) {
      const n = (counts.get(key) || 0) + 1;
      counts.set(key, n);
      return n;
    },
  };
}

/** Counts in Firestore `usage/{uid}_{day}`, written only by the server (rules deny clients). */
function firestoreStore(db, FieldValue) {
  return {
    async increment(key) {
      const ref = db.collection('usage').doc(key);
      return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const n = (snap.exists ? snap.get('aiCalls') || 0 : 0) + 1;
        tx.set(ref, { aiCalls: n, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
        return n;
      });
    },
  };
}

/** Express middleware: needs req.uid (from verifyAuth). limitFor(req) returns the day's limit. */
function createDailyQuota({ store, limitFor, now = Date.now }) {
  return async function dailyQuota(req, res, next) {
    try {
      const t = now();
      const count = await store.increment(`${req.uid}_${istDay(t)}`);
      if (count > limitFor(req)) {
        return res.status(429).json({ error: 'Daily assistant limit reached', resetsAt: nextIstMidnight(t) });
      }
      return next();
    } catch (err) {
      console.error('Quota check failed:', err);
      return res.status(503).json({ error: 'The assistant is not available right now' });
    }
  };
}

module.exports = { createDailyQuota, memoryStore, firestoreStore, istDay, nextIstMidnight };
