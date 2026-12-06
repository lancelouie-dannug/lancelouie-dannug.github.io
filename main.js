(function () {
  // Year + email button
  document.getElementById("year").textContent = new Date().getFullYear();
  var btn = document.getElementById("email-btn");
  btn.href = "mailto:" + window.CONTACT_EMAIL + "?subject=" + encodeURIComponent(window.CONTACT_SUBJECT);

  function esc(s) {
    return String(s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // Embed URL for hosted videos, or null for a plain MP4 file.
  function embedUrl(src) {
    var drive = src.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
    if (drive) return "https://drive.google.com/file/d/" + drive[1] + "/preview";
    var yt = src.match(/(?:shorts\/|youtu\.be\/|v=)([\w-]{6,})/);
    if (yt) return "https://www.youtube.com/embed/" + yt[1] + "?autoplay=1";
    if (/facebook\.com|fb\.watch/.test(src)) {
      return "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(src) +
        "&show_text=false&autoplay=true&width=360&height=640";
    }
    return null;
  }

  function card(r, i, group) {
    var src = r.src || "";
    var inner;
    if (!embedUrl(src)) {
      inner = '<video src="' + esc(src) + '"' + (r.poster ? ' poster="' + esc(r.poster) + '"' : "") +
        ' controls playsinline preload="none"></video>';
    } else {
      // Cover image + play button. The real player only loads on click (keeps the page fast).
      inner = '<button class="play" type="button" data-group="' + group + '" data-i="' + i + '" aria-label="Play ' + esc(r.title || "reel") + '">' +
        (r.poster ? '<img src="' + esc(r.poster) + '" alt="" loading="lazy">' : "") +
        '<span class="play-icon" aria-hidden="true"></span></button>';
    }
    return '<figure class="reel' + (r.wide ? " wide" : "") + '">' +
      '<div class="reel-frame">' + inner + '</div>' +
      '<figcaption>' + (r.title ? '<strong>' + esc(r.title) + '</strong>' : "") +
      (r.client ? '<span>' + esc(r.client) + '</span>' : "") +
      (r.note ? '<p>' + esc(r.note) + '</p>' : "") +
      '</figcaption></figure>';
  }

  var groups = { work: window.REELS || [], case: window.CASE_REELS || [] };

  // Work grid
  var grid = document.getElementById("reel-grid");
  if (groups.work.some(function (r) { return r.wide; })) grid.classList.add("has-wide");
  grid.innerHTML = groups.work.length ? groups.work.map(function (r, i) { return card(r, i, "work"); }).join("") +
    '<div class="reel-cta">' +
      '<p class="mono">Your footage</p>' +
      '<h3>Send 2–3 clips</h3>' +
      '<p>I cut a free 15-second reel from them so you can judge the work.</p>' +
      '<a class="link" href="#contact">Get a free sample</a>' +
    '</div>' :
    '<div class="reel-empty">' +
      '<div class="reel-frame placeholder"><span>9:16</span></div>' +
      '<div><h3>Sample reels on request</h3>' +
      '<p>New reels are going up here. The fastest way to judge my work is a sample cut from your own footage.</p>' +
      '<a class="btn btn-primary" href="#contact">Get a free sample</a></div>' +
    '</div>';

  // Case-study reels
  var caseGrid = document.getElementById("case-reels");
  if (caseGrid) caseGrid.innerHTML = groups.case.map(function (r, i) { return card(r, i, "case"); }).join("");

  // Click to play: swap the cover for the real player.
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".play");
    if (!b) return;
    var r = groups[b.dataset.group][+b.dataset.i];
    b.parentNode.innerHTML = '<iframe src="' + esc(embedUrl(r.src)) + '" title="' + esc(r.title) +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  });
})();
