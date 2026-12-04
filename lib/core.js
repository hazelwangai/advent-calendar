// Shared calendar logic: validation, ids, and the HTTP-agnostic API handler.
// Used by server.js (local / VPS, file storage) and api/handler.js (Vercel, Redis + Blob).

const crypto = require('crypto');

const NIGHTS = 12;
const MAX_JSON = 64 * 1024;
const MAX_PHOTO = 2 * 1024 * 1024;
const MAX_PHOTOS_PER_CAL = 30;
const MAX_MESSAGE = 500;
const STICKERS = ['tree', 'bow', 'cocoa', 'ginger', 'mitten', 'stocking', 'candle', 'globe', 'cane', 'teddy', 'deer', 'wreath', 'gift', 'lantern', 'cat'];
const ID_RE = /^[A-Za-z0-9]{10}$/;
const PHOTO_NAME_RE = /^([A-Za-z0-9]{10})-([A-Za-z0-9]{8})\.jpg$/;
const PHOTO_URL_RE = /^\/photos\/([A-Za-z0-9]{10})-([A-Za-z0-9]{8})\.jpg$/;

function rid(n) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(n);
  let s = '';
  for (let i = 0; i < n; i++) s += abc[bytes[i] % abc.length];
  return s;
}

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// Keep only known fields, with length limits.
function clean(input, id) {
  const d = input && typeof input === 'object' ? input : {};
  const start = /^\d{4}-\d{2}-\d{2}$/.test(d.start) ? d.start : '';
  const nights = [];
  for (let i = 0; i < NIGHTS; i++) {
    const n = (Array.isArray(d.nights) && d.nights[i]) || {};
    let photo = '';
    const m = typeof n.photo === 'string' && n.photo.match(PHOTO_URL_RE);
    if (m && m[1] === id) photo = n.photo;
    nights.push({
      note: str(n.note, 800),
      sticker: STICKERS.includes(n.sticker) ? n.sticker : STICKERS[i % STICKERS.length],
      photo,
      frame: n.frame === 'oval' ? 'oval' : 'polaroid',
      caption: str(n.caption, 40),
    });
  }
  return { to: str(d.to, 40), from: str(d.from, 40), start, nights };
}

function keyOk(cal, key) {
  if (!cal || typeof key !== 'string') return false;
  const a = Buffer.from(cal.editKey), b = Buffer.from(key);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const publicView = (cal) => ({ id: cal.id, ...cal.data, updatedAt: cal.updatedAt });
const json = (status, body, headers) => ({ status, body, headers });
const parseJson = (buf) => JSON.parse(buf.toString('utf8') || '{}');

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

// readBody(limit) -> Promise<Buffer>; store also implements the separate message inbox.
async function handleApi({ method, pathname, key, requester, readBody, store }) {
  try {
    const parts = pathname.split('/').filter(Boolean); // ['api','calendars',id,'photos']
    if (parts[0] !== 'api' || parts[1] !== 'calendars') return json(404, { error: 'not found' });

    if (method === 'POST' && parts.length === 2) {
      const body = parseJson(await readBody(MAX_JSON));
      const id = rid(10);
      const cal = { id, editKey: rid(24), createdAt: Date.now(), updatedAt: Date.now(), data: clean(body, id) };
      await store.putCal(cal);
      return json(201, { id, editKey: cal.editKey, calendar: publicView(cal) });
    }

    if (!ID_RE.test(parts[2] || '')) return json(404, { error: 'not found' });
    const cal = await store.getCal(parts[2]);
    if (!cal) return json(404, { error: 'not found' });

    if (parts.length === 3 && method === 'GET') return json(200, publicView(cal), { 'Cache-Control': 'no-store' });

    if (parts.length === 3 && method === 'PUT') {
      if (!keyOk(cal, key)) return json(403, { error: 'wrong edit key' });
      cal.data = clean(parseJson(await readBody(MAX_JSON)), cal.id);
      cal.updatedAt = Date.now();
      await store.putCal(cal);
      return json(200, publicView(cal));
    }

    if (parts[3] === 'messages' && parts.length === 4 && method === 'GET') {
      if (!keyOk(cal, key)) return json(403, { error: 'wrong edit key' });
      return json(200, { messages: await store.listMessages(cal.id) }, { 'Cache-Control': 'no-store' });
    }

    if (parts[3] === 'messages' && parts.length === 4 && method === 'POST') {
      const body = parseJson(await readBody(4096));
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const night = body.night;
      if (!text || text.length > MAX_MESSAGE || name.length > 40 || !Number.isInteger(night) || night < 1 || night > NIGHTS) {
        return json(400, { error: 'invalid message' });
      }
      const message = { id: rid(12), night, name, text, createdAt: new Date().toISOString() };
      const visitor = crypto.createHash('sha256').update(String(requester || 'unknown')).digest('hex').slice(0, 24);
      const result = await store.addMessage(cal.id, message, visitor);
      if (result === 'rate') return json(429, { error: 'Please wait before sending another note.' });
      if (result === 'full') return json(429, { error: 'This inbox is full.' });
      return json(201, { message: message });
    }

    if (parts[3] === 'messages' && parts.length === 5 && method === 'DELETE') {
      if (!keyOk(cal, key)) return json(403, { error: 'wrong edit key' });
      if (!/^[A-Za-z0-9]{12}$/.test(parts[4])) return json(404, { error: 'not found' });
      return await store.deleteMessage(cal.id, parts[4])
        ? json(200, { ok: true }) : json(404, { error: 'not found' });
    }

    if (parts.length === 4 && parts[3] === 'photos' && method === 'POST') {
      if (!keyOk(cal, key)) return json(403, { error: 'wrong edit key' });
      if ((await store.countPhotos(cal.id)) >= MAX_PHOTOS_PER_CAL) return json(429, { error: 'too many photos' });
      const buf = await readBody(MAX_PHOTO);
      if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return json(415, { error: 'jpeg only' });
      const name = `${cal.id}-${rid(8)}.jpg`;
      await store.savePhoto(cal.id, name, buf);
      return json(201, { url: '/photos/' + name });
    }
    return json(405, { error: 'method not allowed' });
  } catch (e) {
    if (e.status === 413) return json(413, { error: 'too large' });
    if (e instanceof SyntaxError) return json(400, { error: 'bad json' });
    console.error(e);
    return json(500, { error: 'server error' });
  }
}

// Collects a Node request stream with a size cap.
function streamBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0, failed = false;
    req.on('data', (c) => {
      if (failed) return;
      size += c.length;
      if (size > limit) { failed = true; reject(new HttpError(413, 'too large')); return; }
      chunks.push(c);
    });
    req.on('end', () => { if (!failed) resolve(Buffer.concat(chunks)); });
    req.on('error', reject);
  });
}

module.exports = { handleApi, streamBody, HttpError, PHOTO_NAME_RE, PHOTO_URL_RE, ID_RE, NIGHTS };
