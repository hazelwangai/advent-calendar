// Server rules: unlocks by time zone, hidden locked nights, replies, locked edits, share switch.
const test = require('node:test');
const assert = require('node:assert/strict');
const { handleApi } = require('../lib/core');

function memoryStore() {
  const cals = new Map(), states = new Map();
  return {
    async getCal(id) { return cals.has(id) ? structuredClone(cals.get(id)) : null; },
    async putCal(cal) { cals.set(cal.id, structuredClone(cal)); },
    async getState(id) { return states.has(id) ? structuredClone(states.get(id)) : null; },
    async putState(id, s) { states.set(id, structuredClone(s)); },
    async countPhotos() { return 0; },
    async savePhoto() {},
  };
}
// 2026-12-18 09:00 in Seoul is 2026-12-18 00:00 UTC.
const T = (iso) => Date.parse(iso);
function client(store) {
  return (method, pathname, body, { key, now = T('2026-12-18T00:00:00Z') } = {}) =>
    handleApi({ method, pathname, key, now, store, readBody: async () => Buffer.from(body ? JSON.stringify(body) : '') });
}
const nights = Array.from({ length: 12 }, (_, i) => ({ note: 'note ' + (i + 1), sticker: 'deer' }));
async function setup() {
  const call = client(memoryStore());
  const r = await call('POST', '/api/calendars', { to: 'Maya', from: 'Hazel', start: '2026-12-13', tz: 'Asia/Seoul', nights });
  assert.equal(r.status, 201);
  return { call, id: r.body.id, key: r.body.editKey, base: '/api/calendars/' + r.body.id };
}

test('nights unlock at midnight in her time zone', async () => {
  const { call, base } = await setup();
  // 14:59 UTC on Dec 17 is 23:59 in Seoul: night 5 is the latest.
  let r = await call('GET', base, null, { now: T('2026-12-17T14:59:00Z') });
  assert.equal(r.body.unlocked, 5);
  r = await call('GET', base, null, { now: T('2026-12-17T15:00:00Z') });
  assert.equal(r.body.unlocked, 6);
});

test('locked nights are not sent to visitors', async () => {
  const { call, base } = await setup();
  const r = await call('GET', base);
  assert.equal(r.body.nights[5].note, 'note 6');
  assert.deepEqual(r.body.nights[6], { locked: true });
});

test('the edit key sees every night', async () => {
  const { call, base, key } = await setup();
  const r = await call('GET', base, null, { key });
  assert.equal(r.body.nights[11].note, 'note 12');
});

test('a night cannot be opened before it unlocks', async () => {
  const { call, base } = await setup();
  assert.equal((await call('POST', base + '/open', { night: 7 })).status, 403);
  assert.equal((await call('POST', base + '/open', { night: 6 })).status, 200);
});

test('one reply per night', async () => {
  const { call, base } = await setup();
  const r = await call('POST', base + '/replies', { night: 6, text: 'I found a snowman' });
  assert.equal(r.status, 201);
  assert.ok(r.body.token);
  assert.equal((await call('POST', base + '/replies', { night: 6, text: 'again' })).status, 409);
  const view = await call('GET', base);
  assert.equal(view.body.replies[6].text, 'I found a snowman');
  assert.equal(view.body.replies[6].token, undefined);
  assert.ok(view.body.opened[6], 'replying also marks the night opened');
});

test('no reply to a night that has not unlocked', async () => {
  const { call, base } = await setup();
  assert.equal((await call('POST', base + '/replies', { night: 9, text: 'early' })).status, 403);
});

test('a reply can be edited for 5 minutes with its token', async () => {
  const { call, base } = await setup();
  const sent = await call('POST', base + '/replies', { night: 6, text: 'first' });
  const token = sent.body.token;
  assert.equal((await call('PUT', base + '/replies/6', { text: 'x', token: 'wrong' })).status, 403);
  const ok = await call('PUT', base + '/replies/6', { text: 'second', token }, { now: T('2026-12-18T00:04:59Z') });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.reply.text, 'second');
  const late = await call('PUT', base + '/replies/6', { text: 'third', token }, { now: T('2026-12-18T00:05:01Z') });
  assert.equal(late.status, 403);
});

test('opened nights cannot be changed by the creator', async () => {
  const { call, base, key } = await setup();
  await call('POST', base + '/open', { night: 2 });
  const changed = nights.map((x) => ({ ...x, note: 'changed' }));
  const r = await call('PUT', base, { to: 'Maya', from: 'Hazel', start: '2026-12-13', tz: 'Asia/Seoul', nights: changed }, { key });
  assert.equal(r.status, 200);
  assert.equal(r.body.nights[1].note, 'note 2');
  assert.equal(r.body.nights[2].note, 'changed');
});

test('only Spotify links are kept as songs', async () => {
  const { call, base, key } = await setup();
  const songs = nights.map((x, i) => ({ ...x, media: 'song', song: i === 0 ? 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=x' : 'https://example.com/song' }));
  const r = await call('PUT', base, { to: 'Maya', from: 'Hazel', start: '2026-12-13', nights: songs }, { key });
  assert.equal(r.body.nights[0].song, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=x');
  assert.equal(r.body.nights[1].song, '');
});

test('the share link can be turned off and on', async () => {
  const { call, base, key } = await setup();
  assert.equal((await call('POST', base + '/share', { on: false })).status, 403);
  await call('POST', base + '/share', { on: false }, { key });
  assert.equal((await call('GET', base)).status, 410);
  assert.equal((await call('GET', base, null, { key })).status, 200);
  await call('POST', base + '/share', { on: true }, { key });
  assert.equal((await call('GET', base)).status, 200);
});

test('reminders.ics has one 8pm event per night still to come', async () => {
  const { call, base, id } = await setup();
  // Dec 18 09:00 Seoul: night 6 is today, so nights 6–12 get reminders.
  const r = await call('GET', base + '/reminders.ics');
  assert.equal(r.status, 200);
  assert.match(r.headers['Content-Type'], /text\/calendar/);
  const ics = r.text;
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 7);
  assert.match(ics, /SUMMARY:Night 6 is open/);
  assert.doesNotMatch(ics, /Night 5 is open/);
  // 20:00 Seoul on Dec 18 is 11:00 UTC.
  assert.match(ics, /DTSTART:20261218T110000Z/);
  assert.match(ics, new RegExp('UID:' + id + '-night-12@'));
  assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
});

test('reminders follow the share switch', async () => {
  const { call, base, key } = await setup();
  await call('POST', base + '/share', { on: false }, { key });
  assert.equal((await call('GET', base + '/reminders.ics')).status, 410);
});

test('reminders use London time', async () => {
  const call = client(memoryStore());
  const c = await call('POST', '/api/calendars', { to: 'A', from: 'B', start: '2026-12-13', tz: 'Europe/London', nights }, { now: T('2026-12-01T00:00:00Z') });
  const ics = (await call('GET', '/api/calendars/' + c.body.id + '/reminders.ics', null, { now: T('2026-12-01T00:00:00Z') })).text;
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 12);
  assert.match(ics, /DTSTART:20261213T200000Z/);
});

test('nextAt is the next midnight in her time zone', async () => {
  const { call, base } = await setup();
  // Dec 18 09:00 Seoul: night 6 is open, night 7 unlocks Dec 19 00:00 Seoul = Dec 18 15:00 UTC.
  let r = await call('GET', base);
  assert.equal(r.body.nextAt, T('2026-12-18T15:00:00Z'));
  r = await call('GET', base, null, { now: T('2026-12-30T00:00:00Z') });
  assert.equal(r.body.nextAt, null);
});

test('the paper colour is kept, and unknown colours fall back to cream', async () => {
  const { call, base, key } = await setup();
  assert.equal((await call('GET', base)).body.paper, 'cream');
  await call('PUT', base, { to: 'Maya', from: 'Hazel', start: '2026-12-13', tz: 'Asia/Seoul', paper: 'sage', nights }, { key });
  assert.equal((await call('GET', base)).body.paper, 'sage');
  await call('PUT', base, { to: 'Maya', from: 'Hazel', start: '2026-12-13', tz: 'Asia/Seoul', paper: 'neon', nights }, { key });
  assert.equal((await call('GET', base)).body.paper, 'cream');
});

test('her Christmas strip: only after night 12, claimed by the first save, cleaned', async () => {
  const { call, id, base, key } = await setup();
  const xmas = { now: T('2026-12-25T00:00:00Z') };
  assert.equal((await call('PUT', base + '/strip', { color: 'red' })).status, 403);
  const photo = '/photos/' + id + '-abcdEFGH.jpg';
  let r = await call('PUT', base + '/strip', {
    color: 'red', caption: 'Seoul\nDec 2026', frames: { 3: photo, 4: '/photos/OtherCal12-abcdEFGH.jpg', 13: photo },
    stickers: [{ s: 'deer', x: 0.5, y: 2, r: 90 }, { s: 'nope', x: 0, y: 0 }],
  }, xmas);
  assert.equal(r.status, 200);
  const token = r.body.token;
  assert.deepEqual(r.body.strip.frames, { 3: photo });
  assert.equal(r.body.strip.caption, 'Seoul Dec 2026');
  assert.deepEqual(r.body.strip.stickers, [{ s: 'deer', x: 0.5, y: 1, r: 45 }]);
  assert.equal((await call('PUT', base + '/strip', { color: 'pine' }, xmas)).status, 403);
  assert.equal((await call('PUT', base + '/strip', { color: 'pine', token }, xmas)).status, 200);
  r = await call('GET', base, null, { key, ...xmas });
  assert.equal(r.body.strip.color, 'pine');
  assert.equal(r.body.strip.token, undefined);
});
