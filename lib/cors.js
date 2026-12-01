const ALLOWED = ['https://sitt-site-eosin.vercel.app'];
function allow(req, res) {
  const o = req.headers && req.headers.origin;
  res.setHeader('Vary', 'Origin');
  if (o && ALLOWED.includes(o)) res.setHeader('Access-Control-Allow-Origin', o);
}
module.exports = { allow };
