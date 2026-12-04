# The Season of Wonder — a 12-night advent calendar

Make a calendar on your phone (12 notes, stickers, photos), send one link, and the
recipient can open one window each night.
After reading a letter, the recipient can send a short reply. Replies appear in
the creator's private edit page, where they can be refreshed or deleted.

## Run locally

```
node server.js
```

Open http://localhost:8787. No dependencies; needs Node 18+.

- Calendars are saved to `data/calendars/<id>.json`, photos to `data/photos/`.
- Replies are saved separately in `data/messages/<id>.json`; editing a calendar
  does not overwrite its replies. The private edit key is required to read or
  delete replies.
- Photos are resized to 1280px JPEG in the browser before upload.
- Links: `#/c/<id>` (recipient), `#/c/<id>/preview` (all unlocked, nothing saved),
  `#/edit/<id>/<editKey>` (private edit link).
- Set `PORT` and `DATA_DIR` env vars to change the port or storage folder.

## Testing a different date

In the browser console: `window.__ADV_TODAY = '2026-12-18'`, then reload the route.

## Deploy on Vercel

The same API runs as one Vercel function (`api/handler.js`); `vercel.json` rewrites
`/api/*` and `/photos/*` to it and serves `public/` as static files.
Replies use Redis lists on Vercel, separate from the calendar record.

1. Import this GitHub repo in Vercel (framework preset: Other).
2. In the project's Storage tab, create and connect a **Blob** store and an
   **Upstash for Redis** database. They add `BLOB_READ_WRITE_TOKEN` and
   `KV_REST_API_URL` / `KV_REST_API_TOKEN` automatically.
   The Blob store is optional: without it, photos are stored in Redis
   (fine for small use; Upstash free tier has 256MB).
3. Redeploy so the function sees the new variables. `/api/health` shows what was found.

Photos are always served from your own domain (`/photos/...`), so visitors never
need to reach the Blob or Redis hosts directly.
