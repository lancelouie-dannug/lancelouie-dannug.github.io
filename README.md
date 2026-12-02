# Lance Dannug — Portfolio (GitHub Pages)

Short-form video portfolio for koi pond and water-feature builders. Plain HTML/CSS/JS, no build step.

## Put it live on GitHub (about 10 minutes, all in the browser)

1. Sign in at **github.com** (or create a free account). Pick your username carefully: it becomes your link.
2. Click **+ → New repository**.
   - Repository name: **`YOUR-USERNAME.github.io`** (exactly, with your username)
   - Set it to **Public** → **Create repository**.
3. On the empty repo page, click **"uploading an existing file"**.
4. Open this folder in File Explorer, select **everything inside it** (`index.html`, `styles.css`, `main.js`, `reels.js`, `.nojekyll`, `README.md`, and the `reels` and `images` folders) and drag it into the browser. Click **Commit changes**.
5. Go to **Settings → Pages**. Under *Build and deployment*: Source = **Deploy from a branch**, Branch = **main**, folder **/ (root)** → **Save**.
6. Wait 1–2 minutes. Your site is live at **`https://YOUR-USERNAME.github.io`**.

Paste that link into `[YOUR WEBSITE OR PORTFOLIO LINK]` in your outreach drafts.

## Add a reel

1. Export 1080x1920 MP4, under 25 MB.
2. In the repo, open the `reels` folder → **Add file → Upload files** → drop the MP4.
3. Open `reels.js` → pencil icon → add a block like this inside `window.REELS = [ ... ]`:

```js
{
  title: "Waterfall reveal",
  client: "Pond builder, Texas",
  note: "Cut from 40 seconds of raw job-site footage.",
  src: "reels/waterfall-reveal.mp4"
},
```

YouTube Shorts and public Facebook reel links work in `src` too.
4. **Commit changes**. The site updates in about a minute.

## Change the contact email

In `index.html`, near the bottom: `window.CONTACT_EMAIL = "..."`.
