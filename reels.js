// ─────────────────────────────────────────────────────────────
// YOUR REELS — the only file you need to edit to add work.
//
// Each reel is one { } block. Ways to add a video in `src`:
//   1. MP4 file:      put it in the /reels folder →  "reels/my-reel.mp4"  (under 25 MB)
//   2. Google Drive:  the file's link →               "https://drive.google.com/file/d/FILE_ID/view"
//                     (the file must be shared as "Anyone with the link → Viewer")
//   3. YouTube Short: "https://youtube.com/shorts/XXXX"
//   4. Facebook reel: "https://www.facebook.com/reel/XXXX"
//
// `title` = short name under the video, `note` = one plain line about the edit.
// `poster` = cover image shown before the video plays (put it in images/thumbs/).
// Without a poster the card is a dark box until someone clicks play.
// Add  wide: true  only for landscape (16:9) videos.
// Rules (from MEMORY.md): real work only. No stats you can't back up.
// ─────────────────────────────────────────────────────────────

// Shown in the "Work" section. A "Your footage" card is added after the last reel.
window.REELS = [
  {
    title: "Talk to highlight",
    note: "A long talk cut into a tight 9:16 highlight.",
    src: "https://drive.google.com/file/d/1KC_983OmfpiiAVNy4D-qhhVQk0e02JxI/view",
    poster: "images/thumbs/drive-1KC_983OmfpiiAVNy4D-qhhVQk0e02JxI.jpg"
  },
  {
    title: "Kinetic captions",
    note: "Title cards and word-by-word captions.",
    src: "https://drive.google.com/file/d/1VI-0B-deZBl3AqHd0K8OcsrEMMloF3n9/view",
    poster: "images/thumbs/drive-1VI-0B-deZBl3AqHd0K8OcsrEMMloF3n9.jpg"
  },
  {
    title: "Series batch",
    note: "Same series as the one before, edited as a batch.",
    src: "https://drive.google.com/file/d/1hJhs0Gzgwy-9j_LyWh9JDp9PqYPe30l8/view",
    poster: "images/thumbs/drive-1hJhs0Gzgwy-9j_LyWh9JDp9PqYPe30l8.jpg"
  }
];

// Shown inside the Crayfish case study: the page's 8 most-viewed reels (all edited by Lance).
// View counts as shown on Facebook, 2 Dec 2026. Update them when they grow.
window.CASE_REELS = [
  { title: "2.7M views", src: "https://www.facebook.com/reel/696830546739574",  poster: "images/thumbs/fb-696830546739574.jpg" },
  { title: "2.7M views", src: "https://www.facebook.com/reel/761890089909593",  poster: "images/thumbs/fb-761890089909593.jpg" },
  { title: "2.7M views", src: "https://www.facebook.com/reel/1533176665127125", poster: "images/thumbs/fb-1533176665127125.jpg" },
  { title: "2.6M views", src: "https://www.facebook.com/reel/2258518291275810", poster: "images/thumbs/fb-2258518291275810.jpg" },
  { title: "458K views", src: "https://www.facebook.com/reel/905115745872530",  poster: "images/thumbs/fb-905115745872530.jpg" },
  { title: "354K views", src: "https://www.facebook.com/reel/1481061407098101", poster: "images/thumbs/fb-1481061407098101.jpg" },
  { title: "301K views", src: "https://www.facebook.com/reel/1672775407389620", poster: "images/thumbs/fb-1672775407389620.jpg" },
  { title: "295K views", src: "https://www.facebook.com/reel/1474068561400350", poster: "images/thumbs/fb-1474068561400350.jpg" }
];
