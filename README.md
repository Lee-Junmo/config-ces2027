# Config · CES 2027 landing

Static site (no build). Three pages, built from the Figma design:

| Page | Figma | What it does |
|---|---|---|
| `index.html` | B1 첫 화면 | Question, "Start with your task" button, rollout videos |
| `task.html` | B3 | Form: the job, name, company, email, message |
| `thanks.html` | B4 | Thank-you page, links to Catalog and CFG-1, back to start |

Below 900px wide the mobile layout is used (Figma frames at 420 = iPhone Air), above it the desktop layout (1440 frames).

## Still to fill in

1. **Form destination**: `assets/app.js` › `CONFIG.FORM_ENDPOINT`. Until it is set, the form only moves to the thank-you page and sends nothing.
2. Remove `<meta name="robots" content="noindex">` from the three pages when the site goes live.

Videos: `index.html` › `data-yt` on each `.player` is the YouTube video ID. The channel link is `CONFIG.YOUTUBE_CHANNEL` in `assets/app.js`.

## Run locally

```bash
python3 -m http.server 5230
```
