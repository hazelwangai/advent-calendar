// Shared calendar logic: validation, ids, unlock rules and the HTTP-agnostic API handler.
// Used by server.js (local / VPS, file storage) and api/handler.js (Vercel, Redis + Blob).
//
// Rules the server enforces (the browser only mirrors them):
// - Night n unlocks at midnight on (start + n - 1) in the calendar's time zone.
//   Before that, the public view does not include its note, photo or song.
// - She can reply once to each night she has unlocked, and edit that reply for
//   5 minutes with the token she got back when sending it.
// - Once she has opened a night, the creator can no longer change it.
// - The creator can turn the share link off (and on again) with the edit key.

const crypto = require('crypto');

const NIGHTS = 12;
const MAX_JSON = 64 * 1024;
const MAX_PHOTO = 2 * 1024 * 1024;
const MAX_PHOTOS_PER_CAL = 30;
const MAX_REPLY = 500;
const REPLY_EDIT_MS = 5 * 60 * 1000;
const STICKERS = ['tree', 'bow', 'cocoa', 'ginger', 'mitten', 'stocking', 'candle', 'globe', 'cane', 'teddy', 'deer', 'wreath', 'gift', 'lantern', 'cat'];
const TIMEZONES = ['Asia/Seoul', 'Asia/Hong_Kong', 'Asia/Shanghai', 'America/New_York', 'Europe/London', 'America/Los_Angeles'];
const PAPERS = ['cream', 'kraft', 'sage', 'blush', 'sky'];
// Her Christmas strip: once all twelve nights are unlocked she can swap frames for her own photos,
// pick the strip colour, write a caption and stick her stickers on it. The creator sees it on the replies page.
const STRIP_COLORS = ['cream', 'red', 'pine', 'kraft'];
const MAX_STRIP_STICKERS = 24;
const MAX_STRIP_UPLOADS = 36;
const ID_RE = /^[A-Za-z0-9]{10}$/;
const PHOTO_NAME_RE = /^([A-Za-z0-9]{10})-([A-Za-z0-9]{8})\.jpg$/;
const PHOTO_URL_RE = /^\/photos\/([A-Za-z0-9]{10})-([A-Za-z0-9]{8})\.jpg$/;
const SPOTIFY_RE = /^https:\/\/(open\.spotify\.com\/(intl-[a-z-]+\/)?(track|album|playlist|episode)\/[A-Za-z0-9]+|spotify\.link\/[A-Za-z0-9]+)([/?#][^\s]*)?$/;

function rid(n) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(n);
  let s = '';
  for (let i = 0; i < n; i++) s += abc[bytes[i] % abc.length];
  return s;
}

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// ---------- dates ----------
// Today's date (YYYY-MM-DD) in a time zone. ADV_TODAY overrides it for local testing.
function todayIn(tz, now) {
  if (process.env.ADV_TODAY && /^\d{4}-\d{2}-\d{2}$/.test(process.env.ADV_TODAY)) return process.env.ADV_TODAY;
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
function dayNumber(ymd) { const [y, m, d] = ymd.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; }
function unlockedCount(data, now) {
  if (!data.start) return 0;
  const diff = dayNumber(todayIn(data.tz, now)) - dayNumber(data.start);
  return Math.max(0, Math.min(NIGHTS, diff + 1));
}

// ---------- validation ----------
function cleanNight(n, i, id) {
  n = n && typeof n === 'object' ? n : {};
  let photo = '';
  const m = typeof n.photo === 'string' && n.photo.match(PHOTO_URL_RE);
  if (m && m[1] === id) photo = n.photo;
  const song = typeof n.song === 'string' && SPOTIFY_RE.test(n.song.trim()) ? n.song.trim().slice(0, 300) : '';
  return {
    note: str(n.note, 800),
    sticker: STICKERS.includes(n.sticker) ? n.sticker : STICKERS[i % STICKERS.length],
    media: n.media === 'song' ? 'song' : 'photo',
    photo,
    song,
  };
}
function clean(input, id) {
  const d = input && typeof input === 'object' ? input : {};
  const nights = [];
  for (let i = 0; i < NIGHTS; i++) nights.push(cleanNight(Array.isArray(d.nights) ? d.nights[i] : null, i, id));
  return {
    to: str(d.to, 40),
    from: str(d.from, 40),
    start: /^\d{4}-\d{2}-\d{2}$/.test(d.start) ? d.start : '',
    tz: TIMEZONES.includes(d.tz) ? d.tz : TIMEZONES[0],
    paper: PAPERS.includes(d.paper) ? d.paper : PAPERS[0],
    nights,
  };
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
const keyOk = (cal, key) => !!cal && safeEqual(cal.editKey, key);

const emptyState = () => ({ opened: {}, replies: {} });

const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
function cleanStrip(d, id) {
  d = d && typeof d === 'object' ? d : {};
  const frames = {};
  if (d.frames && typeof d.frames === 'object') {
    for (const [k, v] of Object.entries(d.frames)) {
      const n = nightOf(Number(k)), m = typeof v === 'string' && v.match(PHOTO_URL_RE);
      if (n && m && m[1] === id) frames[n] = v;
    }
  }
  const stickers = (Array.isArray(d.stickers) ? d.stickers : []).slice(0, MAX_STRIP_STICKERS)
    .filter((x) => x && STICKERS.includes(x.s))
    .map((x) => ({ s: x.s, x: Math.round(num(x.x, 0, 1) * 1000) / 1000, y: Math.round(num(x.y, 0, 1) * 1000) / 1000, r: Math.round(num(x.r, -45, 45)) }));
  return {
    frames,
    color: STRIP_COLORS.includes(d.color) ? d.color : STRIP_COLORS[0],
    caption: str(d.caption, 60).replace(/[\r\n]+/g, ' '),
    stickers,
  };
}
const publicStrip = (st) => (st ? { frames: st.frames, color: st.color, caption: st.caption, stickers: st.stickers, savedAt: st.savedAt } : null);

// The calendar as a visitor sees it. With the edit key (full), every night is included.
function view(cal, state, full, now) {
  const data = cal.data;
  const unlocked = unlockedCount(data, now);
  const replies = {};
  for (const [n, r] of Object.entries(state.replies || {})) replies[n] = { text: r.text, at: r.at, editedAt: r.editedAt || null };
  return {
    id: cal.id, to: data.to, from: data.from, start: data.start, tz: data.tz,
    paper: PAPERS.includes(data.paper) ? data.paper : PAPERS[0],
    today: todayIn(data.tz, now), unlocked,
    nextAt: nextUnlockAt(data, unlocked),
    nights: data.nights.map((x, i) => (full || i < unlocked ? x : { locked: true })),
    opened: { ...(state.opened || {}) },
    replies,
    strip: publicStrip(state.strip),
    replyEditMs: REPLY_EDIT_MS,
    shareOff: !!cal.shareOff,
    updatedAt: cal.updatedAt,
  };
}

// UTC ms when the next night unlocks (midnight her time), or null once all are open.
function nextUnlockAt(data, unlocked) {
  if (!data.start || unlocked >= NIGHTS) return null;
  const day = new Date((dayNumber(data.start) + unlocked) * 86400000).toISOString().slice(0, 10);
  return zonedToUtc(day, 0, data.tz);
}

const json = (status, body, headers) => ({ status, body, headers });

// ---------- reminders (.ics) ----------
const REMIND_HOUR = 20; // 8pm in her time zone, the same day the night unlocks
// UTC ms for a wall-clock time in a time zone (two passes settle DST edges).
function zonedToUtc(ymd, hour, tz) {
  const [y, m, d] = ymd.split('-').map(Number);
  const want = Date.UTC(y, m - 1, d, hour);
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
  const offset = (t) => {
    const p = Object.fromEntries(fmt.formatToParts(t).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  let t = want - offset(want);
  t = want - offset(t);
  return t;
}
const icsDate = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// Lines longer than 75 octets are folded (RFC 5545), without splitting a UTF-8 character.
function fold(line) {
  const out = [];
  let cur = '', bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}
// One event per night that has not passed yet, each with an alert when it starts.
function remindersIcs(cal, now, origin) {
  const data = cal.data;
  const from = data.from || 'someone';
  const link = origin ? origin + '/#/c/' + cal.id : '';
  const first = Math.max(1, unlockedCount(data, now));
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Season of Wonder//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:' + icsText('Twelve nights from ' + from)];
  for (let n = first; n <= NIGHTS; n++) {
    const day = new Date((dayNumber(data.start) + n - 1) * 86400000).toISOString().slice(0, 10);
    const start = zonedToUtc(day, REMIND_HOUR, data.tz);
    const title = n === NIGHTS ? 'Night 12 is open · the last window ✦' : 'Night ' + n + ' is open ✦';
    lines.push('BEGIN:VEVENT', 'UID:' + cal.id + '-night-' + n + '@season-of-wonder', 'DTSTAMP:' + icsDate(now),
      'DTSTART:' + icsDate(start), 'DTEND:' + icsDate(start + 15 * 60000),
      'SUMMARY:' + icsText(title),
      'DESCRIPTION:' + icsText('A new window from ' + from + ' is waiting in your advent calendar.' + (link ? '\n' + link : '')),
      link ? 'URL:' + link : null,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(title), 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.filter(Boolean).map(fold).join('\r\n') + '\r\n';
}
const parseJson = (buf) => JSON.parse(buf.toString('utf8') || '{}');
const nightOf = (v) => (Number.isInteger(v) && v >= 1 && v <= NIGHTS ? v : 0);

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

// store: getCal, putCal, getState, putState, countPhotos, savePhoto.
// readBody(limit) -> Promise<Buffer>. now: ms timestamp (tests pass their own).
async function handleApi({ method, pathname, key, readBody, store, now = Date.now(), origin = '' }) {
  try {
    const parts = pathname.split('/').filter(Boolean); // ['api','calendars',id,'replies',n]
    if (parts[0] !== 'api' || parts[1] !== 'calendars') return json(404, { error: 'not found' });

    if (method === 'POST' && parts.length === 2) {
      const body = parseJson(await readBody(MAX_JSON));
      const id = rid(10);
      const cal = { id, editKey: rid(24), createdAt: now, updatedAt: now, shareOff: false, data: clean(body, id) };
      await store.putCal(cal);
      return json(201, { id, editKey: cal.editKey, calendar: view(cal, emptyState(), true, now) });
    }

    if (!ID_RE.test(parts[2] || '')) return json(404, { error: 'not found' });
    const cal = await store.getCal(parts[2]);
    if (!cal) return json(404, { error: 'not found' });
    const owner = keyOk(cal, key);
    const action = parts[3] || '';

    // ----- creator only -----
    if (!action && method === 'PUT') {
      if (!owner) return json(403, { error: 'wrong edit key' });
      const state = (await store.getState(cal.id)) || emptyState();
      const next = clean(parseJson(await readBody(MAX_JSON)), cal.id);
      // Nights she has opened stay exactly as she read them.
      next.nights = next.nights.map((x, i) => (state.opened[i + 1] ? cal.data.nights[i] : x));
      cal.data = next;
      cal.updatedAt = now;
      await store.putCal(cal);
      return json(200, view(cal, state, true, now));
    }
    if (action === 'share' && parts.length === 4 && method === 'POST') {
      if (!owner) return json(403, { error: 'wrong edit key' });
      const body = parseJson(await readBody(1024));
      cal.shareOff = body.on === false;
      cal.updatedAt = now;
      await store.putCal(cal);
      return json(200, { shareOff: cal.shareOff });
    }
    if (action === 'photos' && parts.length === 4 && method === 'POST') {
      if (!owner) return json(403, { error: 'wrong edit key' });
      if ((await store.countPhotos(cal.id)) >= MAX_PHOTOS_PER_CAL) return json(429, { error: 'too many photos' });
      const buf = await readBody(MAX_PHOTO);
      if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return json(415, { error: 'jpeg only' });
      const name = `${cal.id}-${rid(8)}.jpg`;
      await store.savePhoto(cal.id, name, buf);
      return json(201, { url: '/photos/' + name });
    }

    // ----- visitors (anyone with the share link) -----
    if (cal.shareOff && !owner) return json(410, { error: 'This calendar’s link has been turned off.' });
    const state = (await store.getState(cal.id)) || emptyState();
    const unlocked = unlockedCount(cal.data, now);

    if (!action && method === 'GET') return json(200, view(cal, state, owner, now), { 'Cache-Control': 'no-store' });

    if (action === 'reminders.ics' && parts.length === 4 && method === 'GET') {
      if (!cal.data.start) return json(404, { error: 'not found' });
      return { status: 200, text: remindersIcs(cal, now, origin), headers: {
        'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="season-of-wonder.ics"', 'Cache-Control': 'no-store' } };
    }

    if (action === 'open' && parts.length === 4 && method === 'POST') {
      const n = nightOf(parseJson(await readBody(1024)).night);
      if (!n) return json(400, { error: 'invalid night' });
      if (n > unlocked) return json(403, { error: 'This night has not opened yet.' });
      if (!state.opened[n]) { state.opened[n] = new Date(now).toISOString(); await store.putState(cal.id, state); }
      return json(200, { opened: state.opened });
    }

    if (action === 'replies' && parts.length === 4 && method === 'POST') {
      const body = parseJson(await readBody(4096));
      const n = nightOf(body.night);
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      if (!n || !text || text.length > MAX_REPLY) return json(400, { error: 'invalid reply' });
      if (n > unlocked) return json(403, { error: 'This night has not opened yet.' });
      if (state.replies[n]) return json(409, { error: 'You already replied to this night.' });
      const reply = { text, at: new Date(now).toISOString(), token: rid(16) };
      state.replies[n] = reply;
      if (!state.opened[n]) state.opened[n] = reply.at;
      await store.putState(cal.id, state);
      return json(201, { reply: { text, at: reply.at, editedAt: null }, token: reply.token });
    }

    if (action === 'replies' && parts.length === 5 && method === 'PUT') {
      const n = nightOf(Number(parts[4]));
      const body = parseJson(await readBody(4096));
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      const reply = n && state.replies[n];
      if (!reply) return json(404, { error: 'not found' });
      if (!safeEqual(reply.token, body.token)) return json(403, { error: 'Only the person who sent this reply can edit it.' });
      if (now - Date.parse(reply.at) > REPLY_EDIT_MS) return json(403, { error: 'The 5 minutes to edit this reply are over.' });
      if (!text || text.length > MAX_REPLY) return json(400, { error: 'invalid reply' });
      reply.text = text;
      reply.editedAt = new Date(now).toISOString();
      await store.putState(cal.id, state);
      return json(200, { reply: { text, at: reply.at, editedAt: reply.editedAt } });
    }

    // ----- her Christmas strip (only once every night is unlocked) -----
    if (action === 'strip' && (method === 'PUT' || method === 'POST')) {
      if (unlocked < NIGHTS) return json(403, { error: 'The strip opens once every night has.' });
      if (method === 'POST' && parts.length === 5 && parts[4] === 'photos') {
        if ((state.stripUploads || 0) >= MAX_STRIP_UPLOADS) return json(429, { error: 'too many photos' });
        const buf = await readBody(MAX_PHOTO);
        if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return json(415, { error: 'jpeg only' });
        const name = `${cal.id}-${rid(8)}.jpg`;
        await store.savePhoto(cal.id, name, buf);
        state.stripUploads = (state.stripUploads || 0) + 1;
        await store.putState(cal.id, state);
        return json(201, { url: '/photos/' + name });
      }
      if (method === 'PUT' && parts.length === 4) {
        const body = parseJson(await readBody(MAX_JSON));
        // The first save claims the strip; later saves need the token it handed back.
        if (state.strip && !safeEqual(state.strip.token, body.token)) return json(403, { error: 'This strip was made on another device.' });
        const token = state.strip ? state.strip.token : rid(16);
        state.strip = { ...cleanStrip(body, cal.id), token, savedAt: new Date(now).toISOString() };
        await store.putState(cal.id, state);
        return json(200, { strip: publicStrip(state.strip), token });
      }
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

module.exports = { STRIP_COLORS, remindersIcs, zonedToUtc, handleApi, streamBody, HttpError, PHOTO_NAME_RE, PHOTO_URL_RE, ID_RE, NIGHTS, TIMEZONES, PAPERS, REPLY_EDIT_MS };
