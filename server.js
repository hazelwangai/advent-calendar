// Zero-dependency server for the 12-night advent calendar (local dev or a small VPS).
// Serves public/, stores calendars and her opens/replies as JSON and photos as JPEG files under data/.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleApi, streamBody, PHOTO_URL_RE } = require('./lib/core');

const PORT = Number(process.env.PORT) || 8787;
const PUBLIC = path.join(__dirname, 'public');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const CAL_DIR = path.join(DATA, 'calendars');
const PHOTO_DIR = path.join(DATA, 'photos');
const STATE_DIR = path.join(DATA, 'state');
fs.mkdirSync(CAL_DIR, { recursive: true });
fs.mkdirSync(PHOTO_DIR, { recursive: true });
fs.mkdirSync(STATE_DIR, { recursive: true });

const calPath = (id) => path.join(CAL_DIR, id + '.json');
const statePath = (id) => path.join(STATE_DIR, id + '.json');
const readJson = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const writeJson = (file, value) => { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(value)); fs.renameSync(tmp, file); };
// Calendars and her opens/replies are kept in separate files, so saving an edit never overwrites a reply.
const store = {
  async getCal(id) { return readJson(calPath(id)); },
  async putCal(cal) { writeJson(calPath(cal.id), cal); },
  async getState(id) { return readJson(statePath(id)); },
  async putState(id, state) { writeJson(statePath(id), state); },
  async countPhotos(id) { return fs.readdirSync(PHOTO_DIR).filter((f) => f.startsWith(id + '-')).length; },
  async savePhoto(id, name, buf) { fs.writeFileSync(path.join(PHOTO_DIR, name), buf); },
};

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
};

function serveFile(res, file, cache) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
      'Content-Length': st.size, 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff',
    });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    const r = await handleApi({
      method: req.method, pathname: url.pathname, key: req.headers['x-edit-key'],
      readBody: (limit) => streamBody(req, limit), store,
      origin: (req.headers['x-forwarded-proto'] || 'http') + '://' + (req.headers.host || 'localhost:' + PORT),
    });
    res.writeHead(r.status, { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...(r.headers || {}) });
    return res.end(r.text != null ? r.text : JSON.stringify(r.body));
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  const pm = url.pathname.match(PHOTO_URL_RE);
  if (pm) return serveFile(res, path.join(PHOTO_DIR, `${pm[1]}-${pm[2]}.jpg`), 'public, max-age=31536000, immutable');
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  return serveFile(res, file, rel.startsWith('/fonts/') ? 'public, max-age=31536000, immutable' : 'no-cache');
});

server.listen(PORT, () => console.log(`advent calendar on http://localhost:${PORT}`));
