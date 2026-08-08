# Stationery 8

A shopping checklist of the stationery to buy for grade 8, in English and
Vietnamese. Tick things off as you buy them; add, edit and delete anything.

**→ <https://hai-scribes.github.io/stationery8/>**

Plain HTML, CSS and JavaScript. No build step, no dependencies, no server, no
account. Open `index.html` and it runs.

## How it saves

Your list lives in `localStorage` on the device you use it on, under the key
`grade8-supplies-v1`. Nothing is uploaded anywhere.

Because it is per-device, there are two buttons for moving it:

- **Save backup** writes the whole list to `grade8-supplies.json`.
- **Restore** reads one back.

### On an iPad, add it to the Home Screen

Safari clears saved data for sites you have not opened in 7 days. Apps added to
the Home Screen are exempt, so open the link in Safari, tap **Share → Add to
Home Screen**. It then works offline and keeps your ticks indefinitely.

## Files

| File | What it is |
|---|---|
| `index.html` | Page shell |
| `app.css` | Ink-on-graph-paper palette, light and dark themes |
| `app.js` | The whole app; the starting 37 items are the `DEFAULTS` array |
| `sw.js` | Service worker, for offline use |
| `manifest.webmanifest` | Makes it installable |

To change the starting list, edit `DEFAULTS` in `app.js`.
