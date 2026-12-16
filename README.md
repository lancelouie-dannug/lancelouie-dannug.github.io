# Lance Dannug — Portfolio (GitHub Pages)

Organic founder media portfolio for B2B advisory and service firms. Plain HTML/CSS/JS, no build step.

Live URL: `https://lancelouie-dannug.github.io`

## Add or swap a clip

1. Export 1080x1920 MP4 (H.264, under 25 MB, ideally 4–8 MB) into `reels/`, plus a 1080x1920 `.jpg` cover in `images/thumbs/`.
2. Edit `reels.js` to point `HERO_REEL` and `REELS` at the files.
3. Push to `main` (or upload via GitHub web upload). GitHub Pages updates in ~1 minute.

## Update contact, Cal.com, or LinkedIn links

At the bottom of `index.html`:
- `window.CONTACT_EMAIL`
- `window.CONTACT_SUBJECT`
- `window.CAL_URL` (leave empty to hide the booking button; paste your Cal.com URL to show it automatically)
- `window.LINKEDIN_URL` (leave empty to hide the footer link; paste your LinkedIn URL to show it automatically)
