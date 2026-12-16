// ─────────────────────────────────────────────────────────────
// PORTFOLIO CLIPS — edit this file to add or swap work.
//
// Supported `src` formats:
//   1. Local MP4:     "reels/my-clip.mp4" (keep under 25 MB)
//   2. Google Drive:  "https://drive.google.com/file/d/FILE_ID/view"
//   3. YouTube Short: "https://youtube.com/shorts/XXXX"
//   4. Facebook reel: "https://www.facebook.com/reel/XXXX"
//
// Rules: real footage only. Never label a spec edit as client work.
// ─────────────────────────────────────────────────────────────

// Playable clip featured inside the hero phone mockup.
window.HERO_REEL = {
  title: "Why 95% of B2B buyers ignore your pitch",
  tag: "9:16 · 0:42",
  caption: "Spec edit · 42s B2B podcast highlight (not a client)",
  src: "reels/b2b-spec-1.mp4",
  poster: "images/thumbs/b2b-spec-1.jpg",
  alt: "Vertical 9:16 B2B podcast spec edit of Ryan from Rocket SaaS with clean captions"
};

// Shown in the "Work" grid (a "Your episode" CTA card renders after the last clip).
window.REELS = [
  {
    badge: "Spec edit · 0:42",
    title: "The 95% B2B content rule",
    sourceLabel: "Ryan (Rocket SaaS) · Success Clues (CC BY)",
    sourceUrl: "https://www.youtube.com/watch?v=lmOoWqcH9gA",
    note: "Two-part editorial cut from a 58-min podcast, multi-cam framed with restrained captions.",
    src: "reels/b2b-spec-1.mp4",
    poster: "images/thumbs/b2b-spec-1.jpg",
    alt: "Spec edit of Ryan from Rocket SaaS explaining the 95/5 B2B content rule"
  },
  {
    badge: "Spec edit · 0:42",
    title: "The embedded CFO model",
    sourceLabel: "Bart Davis (512 Financial) · Success On The Rocks (CC BY)",
    sourceUrl: "https://www.youtube.com/watch?v=xAKPzdqdg_s",
    note: "Standalone founder story pulled from a 49-min interview, punch-in cut on the payoff.",
    src: "reels/b2b-spec-2.mp4",
    poster: "images/thumbs/b2b-spec-2.jpg",
    alt: "Spec edit of Bart Davis, CEO of 512 Financial, sharing an embedded fractional CFO story"
  },
  {
    badge: "Client edit",
    title: "Talk to highlight",
    meta: "Live keynote · 9:16 vertical",
    note: "A long live talk condensed into a tight vertical highlight with clean captions.",
    src: "https://drive.google.com/file/d/1KC_983OmfpiiAVNy4D-qhhVQk0e02JxI/view",
    poster: "images/thumbs/drive-1KC_983OmfpiiAVNy4D-qhhVQk0e02JxI.jpg",
    alt: "Client highlight edit of a keynote speaker at a podium"
  }
];

// Top four reels from the Crayfish organic retention case study (views verified 2 Dec 2026).
window.CASE_REELS = [
  { title: "2.7M views", src: "https://www.facebook.com/reel/696830546739574",  poster: "images/thumbs/fb-696830546739574.jpg" },
  { title: "2.7M views", src: "https://www.facebook.com/reel/761890089909593",  poster: "images/thumbs/fb-761890089909593.jpg" },
  { title: "2.7M views", src: "https://www.facebook.com/reel/1533176665127125", poster: "images/thumbs/fb-1533176665127125.jpg" },
  { title: "2.6M views", src: "https://www.facebook.com/reel/2258518291275810", poster: "images/thumbs/fb-2258518291275810.jpg" }
];
