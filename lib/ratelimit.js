// Fixed-window rate limiter backed by MongoDB (works across serverless instances).
// Counters live in the "ratelimit" collection and expire via a TTL index.
const { db } = require('./store');

let indexReady;
function ensureIndex(col) {
  if (!indexReady) indexReady = col.createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 }).catch((e) => { console.error('ratelimit index', e); indexReady = null; });
  return indexReady;
}

async function check(name, id, max, windowSec) {
  const d = await db();
  const col = d.collection('ratelimit');
  ensureIndex(col);
  const winMs = windowSec * 1000;
  const now = Date.now();
  const winStart = Math.floor(now / winMs) * winMs;
  const r = await col.findOneAndUpdate(
    { _id: name + ':' + id + ':' + winStart },
    { $inc: { n: 1 }, $setOnInsert: { expireAt: new Date(winStart + winMs * 2) } },
    { upsert: true, returnDocument: 'after' }
  );
  const n = Number((r && (r.n !== undefined ? r.n : r.value && r.value.n)) || 1);
  return { ok: n <= max, retryAfter: Math.max(1, Math.ceil((winStart + winMs - now) / 1000)) };
}

const ipOf = (req) => String((req.headers && req.headers['x-forwarded-for'] || '').split(',')[0] || (req.socket && req.socket.remoteAddress) || 'anon').trim();

// Returns true when the request may proceed; otherwise sends 429 and returns false.
// Fails open: if the limiter itself errors, the store keeps working.
async function allow(req, res, name, max, windowSec) {
  try {
    const r = await check(name, ipOf(req), max, windowSec);
    if (!r.ok) {
      res.setHeader('Retry-After', String(r.retryAfter));
      res.status(429).json({ error: 'rate_limited', retryAfter: r.retryAfter });
      return false;
    }
    return true;
  } catch (e) { console.error('ratelimit', e); return true; }
}

module.exports = { allow, check };
