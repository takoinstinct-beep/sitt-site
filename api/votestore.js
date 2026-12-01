const { MongoClient } = require('mongodb');
const crypto = require('crypto');
let cp;
const dbc = () => { if (!cp) cp = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }).connect(); return cp.then(c => c.db(process.env.MONGODB_DB || 'sitt')); };
const col = () => { if (!cp) cp = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }).connect(); return cp.then(c => c.db(process.env.MONGODB_DB || 'sitt').collection('vote_records')); };
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let b = {};
  try { b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch (e) { return res.status(400).json({ ok: false }); }
  const key = process.env.VOTESTORE_KEY || '';
  if (key.length < 20 || !same(b.k || '', key)) return res.status(401).json({ ok: false });
  try {
    const c = await col();
    if (b.a === 'put' && b.rec && Array.isArray(b.rec.designs)) {
      const id = String(b.rec.voter || '') + '|' + String(b.rec.ts || '');
      await c.updateOne({ _id: id }, { $setOnInsert: { rec: b.rec, at: new Date() } }, { upsert: true });
      return res.status(200).json({ ok: true });
    }
    if (b.a === 'all') {
      const rows = await c.find({}).toArray();
      return res.status(200).json({ ok: true, recs: rows.map(r => r.rec) });
    }
    if (b.a === 'stats') {
      const d = await dbc(); const out = {};
      try { out.db = await d.stats(); } catch (e) { out.dbErr = String(e.message).slice(0, 120); }
      try { const l = await d.admin().listDatabases(); out.dbs = l.databases.map(x => [x.name, x.sizeOnDisk]); out.total = l.totalSize; } catch (e) { out.listErr = String(e.message).slice(0, 120); }
      try { const cs = await d.listCollections().toArray(); out.cols = {}; for (const c of cs) { try { const st = await d.command({ collStats: c.name }); out.cols[c.name] = [st.count, st.size, st.storageSize]; } catch (e) {} } } catch (e) {}
      try { const h = await d.admin().command({ hello: 1 }); out.hosts = (h.hosts || []).length; out.setName = h.setName; } catch (e) {}
      return res.status(200).json({ ok: true, out });
    }
    if (b.a === 'catget') {
      const d = await (await dbc()).collection('vote_catalog').findOne({ _id: 'cat' });
      return res.status(200).json({ ok: true, cat: d ? d.cat : null });
    }
    if (b.a === 'catset' && b.cat && Array.isArray(b.cat.shirts)) {
      await (await dbc()).collection('vote_catalog').updateOne({ _id: 'cat' }, { $set: { cat: b.cat, at: new Date() } }, { upsert: true });
      return res.status(200).json({ ok: true });
    }
    if (b.a === 'imgput' && /^[a-z0-9-]{3,40}$/.test(String(b.id || '')) && /^image\//.test(String(b.mime || '')) && typeof b.b64 === 'string' && b.b64.length < 3000000) {
      await (await dbc()).collection('vote_images').updateOne({ _id: b.id }, { $set: { mime: b.mime, b64: b.b64, at: new Date() } }, { upsert: true });
      return res.status(200).json({ ok: true });
    }
    if (b.a === 'imgget') {
      const d = await (await dbc()).collection('vote_images').findOne({ _id: String(b.id || '') });
      return d ? res.status(200).json({ ok: true, mime: d.mime, b64: d.b64 }) : res.status(404).json({ ok: false });
    }
    return res.status(400).json({ ok: false });
  } catch (e) { console.error(e); return res.status(500).json({ ok: false }); }
};
