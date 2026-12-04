// Zero-dependency server for the 12-night advent calendar (local dev or a small VPS).
// Serves public/, stores calendars as JSON and photos as JPEG files under data/.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleApi, streamBody, PHOTO_URL_RE } = require('./lib/core');

const PORT = Number(process.env.PORT) || 8787;
const PUBLIC = path.join(__dirname, 'public');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const CAL_DIR = path.join(DATA, 'calendars');
const PHOTO_DIR = path.join(DATA, 'photos');
const MESSAGE_DIR = path.join(DATA, 'messages');
fs.mkdirSync(CAL_DIR, { recursive: true });
fs.mkdirSync(PHOTO_DIR, { recursive: true });
fs.mkdirSync(MESSAGE_DIR, { recursive: true });

const calPath = (id) => path.join(CAL_DIR, id + '.json');
const messagePath = (id) => path.join(MESSAGE_DIR, id + '.json');
const readMessages = (id) => { try { return JSON.parse(fs.readFileSync(messagePath(id), 'utf8')); } catch { return []; } };
const recentMessages = new Map();
const store = {
  async getCal(id) { try { return JSON.parse(fs.readFileSync(calPath(id), 'utf8')); } catch { return null; } },
  async putCal(cal) { const tmp = calPath(cal.id) + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(cal)); fs.renameSync(tmp, calPath(cal.id)); },
  async countPhotos(id) { return fs.readdirSync(PHOTO_DIR).filter((f) => f.startsWith(id + '-')).length; },
  async savePhoto(id, name, buf) { fs.writeFileSync(path.join(PHOTO_DIR, name), buf); },
  async listMessages(id) { return readMessages(id); },
  async addMessage(id, message, visitor) {
    const rateKey = id + ':' + visitor;
    const now = Date.now();
    if (now - (recentMessages.get(rateKey) || 0) < 30000) return 'rate';
    const messages = readMessages(id);
    if (messages.length >= 200) return 'full';
    recentMessages.set(rateKey, now);
    if (recentMessages.size > 1000) {
      for (const [k, time] of recentMessages) if (now - time >= 30000) recentMessages.delete(k);
    }
    messages.unshift(message);
    const tmp = messagePath(id) + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(messages));
    fs.renameSync(tmp, messagePath(id));
    return null;
  },
  async deleteMessage(id, messageId) {
    const messages = readMessages(id);
    const kept = messages.filter((message) => message.id !== messageId);
    if (kept.length === messages.length) return false;
    const tmp = messagePath(id) + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(kept));
    fs.renameSync(tmp, messagePath(id));
    return true;
  },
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
      requester: req.socket.remoteAddress,
      readBody: (limit) => streamBody(req, limit), store,
    });
    res.writeHead(r.status, { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...(r.headers || {}) });
    return res.end(JSON.stringify(r.body));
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
