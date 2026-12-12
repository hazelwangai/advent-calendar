#!/usr/bin/env node
// Founder tools for the live calendars. Read-only: nothing here changes a calendar.
//
//   node scripts/calendars.mjs check    walk every calendar: dates, notes, photos, songs, share link
//   node scripts/calendars.mjs backup   save every calendar (all 12 nights, replies, strip) and its photos
//
// The calendars come from calendars.txt in the project folder (git-ignored): one private edit link
// per line (https://…/#/edit/<id>/<key>), or "<id> <key>". Lines starting with # are skipped.
// --base <url> points at another server, e.g. --base http://localhost:8799.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const cmd = args[0];
const baseAt = args.indexOf('--base');
const BASE = (baseAt > 0 ? args[baseAt + 1] : 'https://advent-calendar-hazelwangai.vercel.app').replace(/\/$/, '');
const LIST = join(ROOT, 'calendars.txt');

function readList() {
  if (!existsSync(LIST)) {
    console.error('No calendars.txt yet. Put one private edit link per line in ' + LIST);
    process.exit(1);
  }
  const out = [];
  for (const raw of readFileSync(LIST, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/#\/(?:edit|setup|share|replies|preview)\/([A-Za-z0-9]{10})\/([A-Za-z0-9]{24})/) || line.match(/^([A-Za-z0-9]{10})\s+([A-Za-z0-9]{24})$/);
    if (m) out.push({ id: m[1], key: m[2] });
    else console.warn('skipped (not a private edit link): ' + line.slice(0, 60));
  }
  return out;
}

async function getCal({ id, key }) {
  const r = await fetch(`${BASE}/api/calendars/${id}`, { headers: { 'X-Edit-Key': key } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

// Today's date and the next local midnight in a time zone, worked out here, independently of the server.
function todayIn(tz, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
const dayNum = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
const ymdOf = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
function localHour(t, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: 'numeric', minute: 'numeric', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(t).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` };
}

async function head(url) {
  try {
    const r = await fetch(BASE + url);
    const type = r.headers.get('content-type') || '';
    await r.arrayBuffer();
    return r.ok && type.startsWith('image/') ? '' : `HTTP ${r.status} ${type}`;
  } catch (e) { return e.message; }
}

async function check() {
  const list = readList();
  let problems = 0;
  for (const c of list) {
    let cal;
    try { cal = await getCal(c); } catch (e) { console.log(`\n✗ ${c.id}: could not load (${e.message})`); problems++; continue; }
    const issues = [], notes = [];
    const who = `${cal.to || '(no name)'} from ${cal.from || '(no name)'}`;
    if (!cal.start) issues.push('no start date');
    if (cal.shareOff) issues.push('share link is turned OFF');
    // The server's unlock count against our own reading of the calendar's clock.
    if (cal.start) {
      const expect = Math.max(0, Math.min(12, dayNum(todayIn(cal.tz)) - dayNum(cal.start) + 1));
      if (expect !== cal.unlocked) issues.push(`server says ${cal.unlocked} nights unlocked, expected ${expect}`);
      if (cal.nextAt) {
        const at = localHour(cal.nextAt, cal.tz);
        const want = ymdOf(dayNum(cal.start) + cal.unlocked);
        if (at.hm !== '00:00' || at.date !== want) issues.push(`next night opens ${at.date} ${at.hm} ${cal.tz}, expected ${want} 00:00`);
        else notes.push(`next: night ${cal.unlocked + 1} at midnight ${want} (${cal.tz})`);
      }
    }
    const empty = [], broken = [], songless = [];
    for (let i = 0; i < 12; i++) {
      const n = cal.nights[i];
      if (!n.note || !n.note.trim()) empty.push(i + 1);
      if (n.media === 'song' && !n.song) songless.push(i + 1);
      if (n.media !== 'song' && n.photo) { const bad = await head(n.photo); if (bad) broken.push(`${i + 1} (${bad})`); }
    }
    for (const u of Object.values((cal.strip && cal.strip.frames) || {})) { const bad = await head(u); if (bad) broken.push(`strip photo (${bad})`); }
    if (empty.length) issues.push('nights with no note: ' + empty.join(', '));
    if (songless.length) issues.push('song nights with no song link: ' + songless.join(', '));
    if (broken.length) issues.push('photos that do not load: ' + broken.join(', '));
    const opened = Object.keys(cal.opened || {}).length, replied = Object.keys(cal.replies || {}).length;
    notes.push(`${cal.unlocked}/12 unlocked · ${opened} opened · ${replied} repl${replied === 1 ? 'y' : 'ies'}${cal.strip ? ' · strip made' : ''}`);
    problems += issues.length;
    console.log(`\n${issues.length ? '✗' : '✓'} ${who}  [${c.id}]  starts ${cal.start || '?'}`);
    for (const x of issues) console.log('   ! ' + x);
    for (const x of notes) console.log('   · ' + x);
  }
  console.log(`\n${list.length} calendar${list.length === 1 ? '' : 's'} checked, ${problems ? problems + ' problem' + (problems === 1 ? '' : 's') : 'no problems'}.`);
  process.exit(problems ? 2 : 0);
}

async function backup() {
  const list = readList();
  const stamp = new Date().toISOString().replace(/[:]/g, '-').slice(0, 16);
  const dir = join(ROOT, 'backups', stamp);
  mkdirSync(join(dir, 'photos'), { recursive: true });
  let photos = 0, failed = 0;
  for (const c of list) {
    let cal;
    try { cal = await getCal(c); } catch (e) { console.log(`✗ ${c.id}: could not load (${e.message})`); failed++; continue; }
    writeFileSync(join(dir, `${c.id}.json`), JSON.stringify({ editKey: c.key, savedAt: new Date().toISOString(), calendar: cal }, null, 2));
    const urls = new Set(cal.nights.map((n) => n.photo).filter(Boolean));
    for (const u of Object.values((cal.strip && cal.strip.frames) || {})) urls.add(u);
    for (const u of urls) {
      try {
        const r = await fetch(BASE + u);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        writeFileSync(join(dir, 'photos', u.split('/').pop()), Buffer.from(await r.arrayBuffer()));
        photos++;
      } catch (e) { console.log(`  ! ${u}: ${e.message}`); failed++; }
    }
    console.log(`✓ ${cal.to || c.id}: ${urls.size} photo${urls.size === 1 ? '' : 's'}`);
  }
  console.log(`\nSaved ${list.length} calendars and ${photos} photos to ${dir}${failed ? ` (${failed} failed)` : ''}`);
}

if (cmd === 'check') check();
else if (cmd === 'backup') backup();
else { console.log('usage: node scripts/calendars.mjs check|backup [--base <url>]'); process.exit(1); }
