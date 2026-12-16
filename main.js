(function () {
  // Year + contact links
  document.getElementById("year").textContent = new Date().getFullYear();
  var emailBtn = document.getElementById("email-btn");
  if (emailBtn) {
    emailBtn.href = "mailto:" + window.CONTACT_EMAIL + "?subject=" + encodeURIComponent(window.CONTACT_SUBJECT);
  }
  if (window.CAL_URL) {
    var calBtn = document.getElementById("cal-btn");
    if (calBtn) {
      calBtn.href = window.CAL_URL;
      calBtn.hidden = false;
    }
  }
  if (window.LINKEDIN_URL) {
    var liLink = document.getElementById("linkedin-link");
    if (liLink) {
      liLink.href = window.LINKEDIN_URL;
      liLink.hidden = false;
    }
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // Embed URL for hosted videos, or null for a local MP4 file.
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
    var badge = r.badge ? '<span class="reel-badge">' + esc(r.badge) + '</span>' : "";
    var inner = '<button class="play" type="button" data-group="' + group + '" data-i="' + i +
      '" aria-label="Play ' + esc(r.title || "clip") + '">' +
      (r.poster ? '<img src="' + esc(r.poster) + '" alt="' + esc(r.alt || r.title || "") + '" loading="lazy">' : "") +
      '<span class="play-icon" aria-hidden="true"></span></button>';

    var sourceLine = r.sourceUrl
      ? '<span class="meta"><a class="src-link" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener">' +
        esc(r.sourceLabel || "Source") + '</a></span>'
      : (r.meta ? '<span class="meta">' + esc(r.meta) + '</span>' : "");

    return '<figure class="reel' + (r.wide ? " wide" : "") + '">' +
      '<div class="reel-frame">' + badge + inner + '</div>' +
      '<figcaption>' +
      (r.title ? '<strong>' + esc(r.title) + '</strong>' : "") +
      sourceLine +
      (r.note ? '<p>' + esc(r.note) + '</p>' : "") +
      '</figcaption></figure>';
  }

  var groups = {
    hero: window.HERO_REEL ? [window.HERO_REEL] : [],
    work: window.REELS || [],
    case: window.CASE_REELS || []
  };

  // Hero playable phone
  var heroMount = document.getElementById("hero-phone-screen");
  var heroCap = document.getElementById("hero-phone-cap");
  if (heroMount && groups.hero.length) {
    var hr = groups.hero[0];
    heroMount.innerHTML =
      '<span class="phone-tag">' + esc(hr.tag || "9:16") + '</span>' +
      '<button class="play" type="button" data-group="hero" data-i="0" aria-label="Play ' + esc(hr.title || "featured clip") + '">' +
      '<img src="' + esc(hr.poster) + '" alt="' + esc(hr.alt || hr.title || "") + '" width="360" height="640">' +
      '<span class="play-icon" aria-hidden="true"></span></button>';
    if (heroCap && hr.caption) heroCap.textContent = hr.caption;
  }

  // Work grid
  var grid = document.getElementById("reel-grid");
  if (grid) {
    if (groups.work.some(function (r) { return r.wide; })) grid.classList.add("has-wide");
    grid.innerHTML = groups.work.length
      ? groups.work.map(function (r, i) { return card(r, i, "work"); }).join("") +
        '<div class="reel-cta">' +
          '<p class="mono">Your episode</p>' +
          '<h3>Send 1 YouTube link</h3>' +
          '<p>I pull one clean 45-second clip from a video you already recorded so you can judge the pacing.</p>' +
          '<a class="link" href="#contact">Get a free clip</a>' +
        '</div>'
      : '<div class="reel-empty">' +
          '<div class="reel-frame placeholder"><span>9:16</span></div>' +
          '<div><h3>Sample clips on request</h3>' +
          '<p>Send one podcast or YouTube link and I will cut a clean 45-second highlight from it.</p>' +
          '<a class="btn btn-primary" href="#contact">Get a free clip</a></div>' +
        '</div>';
  }

  // Case-study reels
  var caseGrid = document.getElementById("case-reels");
  if (caseGrid) caseGrid.innerHTML = groups.case.map(function (r, i) { return card(r, i, "case"); }).join("");

  // Click to play: swap the poster button for native <video> (local MP4) or <iframe> (hosted).
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".play");
    if (!b) return;
    var r = groups[b.dataset.group][+b.dataset.i];
    if (!r) return;
    var url = embedUrl(r.src || "");
    var parent = b.parentNode;
    if (url) {
      parent.innerHTML = '<iframe src="' + esc(url) + '" title="' + esc(r.title || "Clip") +
        '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    } else {
      parent.innerHTML = '<video src="' + esc(r.src) + '"' +
        (r.poster ? ' poster="' + esc(r.poster) + '"' : "") +
        ' controls autoplay playsinline></video>';
    }
  });
})();
