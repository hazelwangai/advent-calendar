# The Season of Wonder — a 12-night advent calendar

Make a calendar on your phone (12 notes, each with a sticker and a photo or a
Spotify song), send one link, and the recipient opens one window each night.
The look follows the prototype in `design/season-of-wonder/`.

Rules the server enforces:

- Night n opens at midnight on (start date + n − 1) in the calendar's time zone.
  Until then the public link does not include that night's note, photo or song.
- She can reply once to each opened night and edit that reply for 5 minutes.
- Once she has opened a night, the creator can no longer change it.
- The creator can turn the share link off and on again from the share page.
- `GET /api/calendars/<id>/reminders.ics` gives her one calendar reminder per night still to come,
  at 8pm in the calendar's time zone (the "Remind me nightly" link on the sticker shelf).

## Run locally

```
node server.js
```

Open http://localhost:8787. No dependencies; needs Node 18+.

- Calendars are saved to `data/calendars/<id>.json`, photos to `data/photos/`.
- Which nights she opened and her replies are saved separately in
  `data/state/<id>.json`; editing a calendar never overwrites them.
- Photos are resized to 1280px JPEG in the browser before upload.
- Links: `#/c/<id>` (recipient), `#/new` (make one), and private links with the
  edit key: `#/setup/<id>/<key>`, `#/edit/<id>/<key>`, `#/share/<id>/<key>`,
  `#/replies/<id>/<key>`, `#/preview/<id>/<key>` (every night open, nothing saved).
- Set `PORT` and `DATA_DIR` env vars to change the port or storage folder.

## Testing a different date

Start the server with `ADV_TODAY=2026-12-18 node server.js` to pretend it is that date.

Run the server rule tests with `npm test`.

## Deploy on Vercel

The same API runs as one Vercel function (`api/handler.js`); `vercel.json` rewrites
`/api/*` and `/photos/*` to it and serves `public/` as static files.
Opened nights and replies use the Redis key `state:<id>`, separate from the calendar record.

1. Import this GitHub repo in Vercel (framework preset: Other).
2. In the project's Storage tab, create and connect a **Blob** store and an
   **Upstash for Redis** database. They add `BLOB_READ_WRITE_TOKEN` and
   `KV_REST_API_URL` / `KV_REST_API_TOKEN` automatically.
   The Blob store is optional: without it, photos are stored in Redis
   (fine for small use; Upstash free tier has 256MB).
3. Redeploy so the function sees the new variables. `/api/health` shows what was found.

Photos are always served from your own domain (`/photos/...`), so visitors never
need to reach the Blob or Redis hosts directly.

## Checking and backing up the live calendars

Put one private edit link per line in `calendars.txt` (git-ignored, stays on this machine), then:

- `node scripts/calendars.mjs check`: for every calendar, confirms the nights unlock at midnight in the receiver's time zone, every night has a note, photos load, song nights have a song, and the share link is on.
- `node scripts/calendars.mjs backup`: saves every calendar (all 12 nights, replies, the Christmas strip) and its photos to `backups/<time>/`.

Both only read. `--base http://localhost:8799` points them at a local server.
