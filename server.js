// Zero-dependency server for the 12-night advent calendar.
// Serves public/, stores calendars as JSON and photos as JPEG files under data/.
// Works the same locally and on a small VPS (e.g. a Hong Kong server).

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 8787;
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA = process.env.DATA_DIR || path.join(ROOT, 'data');
const CAL_DIR = path.join(DATA, 'calendars');
const PHOTO_DIR = path.join(DATA, 'photos');
fs.mkdirSync(CAL_DIR, { recursive: true });
fs.mkdirSync(PHOTO_DIR, { recursive: true });

const NIGHTS = 12;
const MAX_JSON = 64 * 1024;
const MAX_PHOTO = 2 * 1024 * 1024;
const MAX_PHOTOS_PER_CAL = 30;
const STICKERS = ['tree', 'bow', 'cocoa', 'ginger', 'mitten', 'stocking', 'candle', 'globe', 'cane', 'teddy', 'deer', 'wreath', 'gift', 'lantern'];

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
};

const ID_RE = /^[A-Za-z0-9]{10}$/;
const PHOTO_RE = /^\/photos\/([A-Za-z0-9]{10})-([A-Za-z0-9]{8})\.jpg$/;

function rid(n) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(n);
  let s = '';
  for (let i = 0; i < n; i++) s += abc[bytes[i] % abc.length];
  return s;
}

function send(res, code, body, headers = {}) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, {
    'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(isObj ? JSON.stringify(body) : body);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const calPath = (id) => path.join(CAL_DIR, id + '.json');
function loadCal(id) {
  if (!ID_RE.test(id)) return null;
  try { return JSON.parse(fs.readFileSync(calPath(id), 'utf8')); } catch { return null; }
}
function saveCal(cal) {
  const tmp = calPath(cal.id) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(cal));
  fs.renameSync(tmp, calPath(cal.id));
}
function keyOk(cal, key) {
  if (!cal || typeof key !== 'string') return false;
  const a = Buffer.from(cal.editKey), b = Buffer.from(key);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// Only keep fields we know about, with length limits.
function clean(input, id) {
  const d = input && typeof input === 'object' ? input : {};
  const start = /^\d{4}-\d{2}-\d{2}$/.test(d.start) ? d.start : '';
  const nights = [];
  for (let i = 0; i < NIGHTS; i++) {
    const n = (Array.isArray(d.nights) && d.nights[i]) || {};
    let photo = '';
    const m = typeof n.photo === 'string' && n.photo.match(PHOTO_RE);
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

function publicView(cal) {
  return { id: cal.id, ...cal.data, updatedAt: cal.updatedAt };
}

async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api','calendars',id,'photos']
  const key = req.headers['x-edit-key'];

  if (req.method === 'POST' && parts.length === 2 && parts[1] === 'calendars') {
    const body = JSON.parse((await readBody(req, MAX_JSON)).toString('utf8') || '{}');
    const id = rid(10);
    const cal = { id, editKey: rid(24), createdAt: Date.now(), updatedAt: Date.now(), data: clean(body, id) };
    saveCal(cal);
    return send(res, 201, { id, editKey: cal.editKey, calendar: publicView(cal) });
  }

  if (parts[1] !== 'calendars' || !ID_RE.test(parts[2] || '')) return send(res, 404, { error: 'not found' });
  const cal = loadCal(parts[2]);
  if (!cal) return send(res, 404, { error: 'not found' });

  if (parts.length === 3 && req.method === 'GET') {
    return send(res, 200, publicView(cal), { 'Cache-Control': 'no-store' });
  }
  if (parts.length === 3 && req.method === 'PUT') {
    if (!keyOk(cal, key)) return send(res, 403, { error: 'wrong edit key' });
    const body = JSON.parse((await readBody(req, MAX_JSON)).toString('utf8') || '{}');
    cal.data = clean(body, cal.id);
    cal.updatedAt = Date.now();
    saveCal(cal);
    return send(res, 200, publicView(cal));
  }
  if (parts.length === 4 && parts[3] === 'photos' && req.method === 'POST') {
    if (!keyOk(cal, key)) return send(res, 403, { error: 'wrong edit key' });
    const count = fs.readdirSync(PHOTO_DIR).filter((f) => f.startsWith(cal.id + '-')).length;
    if (count >= MAX_PHOTOS_PER_CAL) return send(res, 429, { error: 'too many photos' });
    const buf = await readBody(req, MAX_PHOTO);
    if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return send(res, 415, { error: 'jpeg only' });
    const name = `${cal.id}-${rid(8)}.jpg`;
    fs.writeFileSync(path.join(PHOTO_DIR, name), buf);
    return send(res, 201, { url: '/photos/' + name });
  }
  return send(res, 405, { error: 'method not allowed' });
}

function serveFile(res, file, cache) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found');
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
    });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
    const pm = url.pathname.match(PHOTO_RE);
    if (pm) return serveFile(res, path.join(PHOTO_DIR, `${pm[1]}-${pm[2]}.jpg`), 'public, max-age=31536000, immutable');
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const file = path.normalize(path.join(PUBLIC, rel));
    if (!file.startsWith(PUBLIC + path.sep)) return send(res, 403, 'Forbidden');
    const cache = /\/fonts\//.test(rel) ? 'public, max-age=31536000, immutable' : 'no-cache';
    return serveFile(res, file, cache);
  } catch (e) {
    if (e.code === 413) return send(res, 413, { error: 'too large' });
    if (e instanceof SyntaxError) return send(res, 400, { error: 'bad json' });
    console.error(e);
    return send(res, 500, { error: 'server error' });
  }
});

server.listen(PORT, () => console.log(`advent calendar on http://localhost:${PORT}`));
