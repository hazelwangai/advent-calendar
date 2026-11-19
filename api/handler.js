// Vercel function: every /api/* and /photos/* request is rewritten here (see vercel.json).
// Calendars live in Upstash Redis (REST API), photos in Vercel Blob.

const { put } = require('@vercel/blob');
const { handleApi, streamBody, PHOTO_NAME_RE } = require('../lib/core');

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  if (!REDIS_URL || !REDIS_TOKEN) throw new Error('Redis is not connected to this Vercel project');
  const r = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error('redis: ' + j.error);
  return j.result;
}

const store = {
  async getCal(id) { const v = await redis('GET', 'cal:' + id); return v ? JSON.parse(v) : null; },
  async putCal(cal) { await redis('SET', 'cal:' + cal.id, JSON.stringify(cal)); },
  async countPhotos(id) { return Number(await redis('GET', 'photocount:' + id)) || 0; },
  async savePhoto(id, name, buf) {
    const blob = await put('photos/' + name, buf, { access: 'public', contentType: 'image/jpeg', addRandomSuffix: true });
    await redis('SET', 'photo:' + name, blob.url);
    await redis('INCR', 'photocount:' + id);
  },
};

async function servePhoto(name, res) {
  if (!PHOTO_NAME_RE.test(name || '')) { res.statusCode = 404; return res.end('Not found'); }
  const url = await redis('GET', 'photo:' + name);
  if (!url) { res.statusCode = 404; return res.end('Not found'); }
  const r = await fetch(url);
  if (!r.ok) { res.statusCode = 502; return res.end('Photo unavailable'); }
  const buf = Buffer.from(await r.arrayBuffer());
  res.statusCode = 200;
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(buf);
}

module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const photo = url.searchParams.get('photo');
    if (photo !== null) return await servePhoto(photo, res);

    const p = url.searchParams.get('p') || '';
    const r = await handleApi({
      method: req.method,
      pathname: '/api/' + p,
      key: req.headers['x-edit-key'],
      readBody: (limit) => streamBody(req, limit),
      store,
    });
    res.statusCode = r.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    for (const [k, v] of Object.entries(r.headers || {})) res.setHeader(k, v);
    res.end(JSON.stringify(r.body));
  } catch (e) {
    console.error(e);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'server error' }));
  }
};

// Read the raw body ourselves (needed for photo uploads).
module.exports.config = { api: { bodyParser: false } };
