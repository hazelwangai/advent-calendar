// Vercel function: every /api/* and /photos/* request is rewritten here (see vercel.json).
// Calendars live in Upstash Redis (REST API). Photos go to Vercel Blob when a Blob
// store is connected; otherwise they are stored base64-encoded in Redis.

const { put } = require('@vercel/blob');
const { handleApi, streamBody, PHOTO_NAME_RE } = require('../lib/core');

// Vercel lets each connected store use a custom env prefix, so look for any
// *_REST_API_URL / *_REDIS_REST_URL pair rather than one fixed name.
function findRedisEnv() {
  const env = process.env;
  const pairs = [['KV_REST_API_URL', 'KV_REST_API_TOKEN'], ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']];
  for (const k of Object.keys(env)) {
    if (/_REST_API_URL$/.test(k)) pairs.push([k, k.replace(/_URL$/, '_TOKEN')]);
    if (/_REDIS_REST_URL$/.test(k)) pairs.push([k, k.replace(/_URL$/, '_TOKEN')]);
  }
  for (const [u, t] of pairs) if (env[u] && env[t]) return { url: env[u], token: env[t], name: u };
  return { url: '', token: '', name: '' };
}
const { url: REDIS_URL, token: REDIS_TOKEN, name: REDIS_ENV } = findRedisEnv();
const BLOB_ENV = Object.keys(process.env).find((k) => /BLOB_READ_WRITE_TOKEN$/.test(k)) || '';
const BLOB_TOKEN = BLOB_ENV ? process.env[BLOB_ENV] : '';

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
    if (BLOB_TOKEN) {
      const blob = await put('photos/' + name, buf, { access: 'public', contentType: 'image/jpeg', addRandomSuffix: true, token: BLOB_TOKEN });
      await redis('SET', 'photo:' + name, blob.url);
    } else {
      await redis('SET', 'photodata:' + name, buf.toString('base64'));
    }
    await redis('INCR', 'photocount:' + id);
  },
  async listMessages(id) {
    const items = await redis('LRANGE', 'messages:' + id, 0, -1);
    return (items || []).map((item) => JSON.parse(item));
  },
  async addMessage(id, message, visitor) {
    const allowed = await redis('SET', 'message-rate:' + id + ':' + visitor, '1', 'EX', 30, 'NX');
    if (allowed !== 'OK') return 'rate';
    const listKey = 'messages:' + id;
    if (Number(await redis('LLEN', listKey)) >= 200) return 'full';
    await redis('LPUSH', listKey, JSON.stringify(message));
    return null;
  },
  async deleteMessage(id, messageId) {
    const listKey = 'messages:' + id;
    const items = await redis('LRANGE', listKey, 0, -1);
    const found = (items || []).find((item) => JSON.parse(item).id === messageId);
    if (!found) return false;
    await redis('LREM', listKey, 1, found);
    return true;
  },
};

async function servePhoto(name, res) {
  if (!PHOTO_NAME_RE.test(name || '')) { res.statusCode = 404; return res.end('Not found'); }
  let buf;
  const url = await redis('GET', 'photo:' + name);
  if (url) {
    const r = await fetch(url);
    if (!r.ok) { res.statusCode = 502; return res.end('Photo unavailable'); }
    buf = Buffer.from(await r.arrayBuffer());
  } else {
    const data = await redis('GET', 'photodata:' + name);
    if (!data) { res.statusCode = 404; return res.end('Not found'); }
    buf = Buffer.from(data, 'base64');
  }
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
    if (p === 'health') {
      // Setup check: which env var names were found (never their values) and whether Redis answers.
      let redisPing = 'not configured';
      if (REDIS_URL) { try { redisPing = String(await redis('PING')); } catch (e) { redisPing = 'error: ' + String(e.message).slice(0, 80); } }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(JSON.stringify({ redisEnv: REDIS_ENV || null, redisPing, blobEnv: BLOB_ENV || null, photoStore: BLOB_TOKEN ? 'blob' : 'redis' }));
    }
    const r = await handleApi({
      method: req.method,
      pathname: '/api/' + p,
      key: req.headers['x-edit-key'],
      requester: String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || req.socket.remoteAddress || '').split(',')[0].trim(),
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
