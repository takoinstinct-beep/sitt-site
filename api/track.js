const { track } = require('../lib/store');
module.exports = async (req, res) => {
  require('../lib/cors').allow(req, res);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!(await require('../lib/ratelimit').allow(req, res, 'track', 30, 60))) return;
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const out = await track(b.orderNo, b.phone);
    res.status(out.status).json(out.json);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server_error' }); }
};
