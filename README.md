# The Season of Wonder — a 12-night advent calendar

Make a calendar on your phone (12 notes, stickers, photos), send one link, and the
recipient can open one window each night.

## Run locally

```
node server.js
```

Open http://localhost:8787. No dependencies; needs Node 18+.

- Calendars are saved to `data/calendars/<id>.json`, photos to `data/photos/`.
- Photos are resized to 1280px JPEG in the browser before upload.
- Links: `#/c/<id>` (recipient), `#/c/<id>/preview` (all unlocked, nothing saved),
  `#/edit/<id>/<editKey>` (private edit link).
- Set `PORT` and `DATA_DIR` env vars to change the port or storage folder.

## Testing a different date

In the browser console: `window.__ADV_TODAY = '2026-12-18'`, then reload the route.
