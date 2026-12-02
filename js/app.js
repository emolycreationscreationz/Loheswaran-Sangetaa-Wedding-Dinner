(function () {
  "use strict";
  var C = window.INVITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- fill text from config ---------- */
  $$("[data-t]").forEach(function (el) {
    var v = C[el.getAttribute("data-t")];
    if (v != null) el.textContent = v;
  });
  var mono = C.monogram || [];
  $$('[data-t="mono0"]').forEach(function (el) { el.textContent = mono[0] || ""; });
  $$('[data-t="mono1"]').forEach(function (el) { el.textContent = mono[1] || ""; });
  if (mono[0]) $$(".seal__mono .m0").forEach(function (t) { t.textContent = mono[0]; });
  if (mono[1]) $$(".seal__mono .m1").forEach(function (t) { t.textContent = mono[1]; });

  /* ---------- vintage gold frame on every page ---------- */
  var FRAME = '<div class="gframe" aria-hidden="true">' +
    ["tl", "tr", "bl", "br"].map(function (k) { return '<svg class="gframe__c gframe__c--' + k + '"><use href="#gfCorner"/></svg>'; }).join("") +
    ["t", "b", "l", "r"].map(function (k) { return '<span class="gframe__e gframe__e--' + k + '"></span>'; }).join("") +
    '<svg class="gframe__crest gframe__crest--t"><use href="#gfCrest"/></svg>' +
    '<svg class="gframe__crest gframe__crest--b"><use href="#gfCrest"/></svg></div>';
  $$("[data-gframe]").forEach(function (s) { s.insertAdjacentHTML("beforeend", FRAME); });

  /* ---------- personalised guest name: ?to=Name ---------- */
  try {
    var to = new URLSearchParams(location.search).get("to");
    if (to) {
      var g = $("#guest");
      g.textContent = "Specially for";
      var b = document.createElement("b");
      b.textContent = to.slice(0, 60);
      g.appendChild(b);
      g.hidden = false;
    }
  } catch (e) {}

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cover = $("#cover");
  var main = $("#main");
  var seal = $("#seal");
  var sparksBox = $("#sparks");

  /* ---------- line the envelope photo up with the screen ----------
     seal = centre + radius of the printed seal in the photo (original pixels). The photo is placed
     so the seal sits exactly in the middle of the screen, scaled just enough to cover every edge. */
  var ENVELOPES = {
    portrait:  { w: 768,  h: 1376, seal: [383, 689, 138] },
    landscape: { w: 1376, h: 768,  seal: [688, 385, 145] }
  };
  function layoutEnvelope() {
    var W = window.innerWidth, H = window.innerHeight;
    var E = W / H >= 1 ? ENVELOPES.landscape : ENVELOPES.portrait;   // same rule as the CSS media query
    var sx = E.seal[0], sy = E.seal[1];
    var s = Math.max(W / E.w, H / E.h, W / (2 * sx), W / (2 * (E.w - sx)), H / (2 * sy), H / (2 * (E.h - sy)));
    var st = cover.style;
    st.setProperty("--bg-size", E.w * s + "px " + E.h * s + "px");
    st.setProperty("--bg-pos", (W / 2 - sx * s) + "px " + (H / 2 - sy * s) + "px");
    st.setProperty("--cx", W / 2 + "px");
    st.setProperty("--cy", H / 2 + "px");
    st.setProperty("--seal-d", E.seal[2] * 2 * 1.06 * s + "px");      // the seal image includes a 6% margin
  }
  layoutEnvelope();
  window.addEventListener("resize", layoutEnvelope);

  /* ---------- golden sparks from the centre ---------- */
  function sparks(n) {
    if (reduce) return;
    var w = window.innerWidth, h = window.innerHeight;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span");
      var a = Math.random() * Math.PI * 2;
      var dist = (0.15 + Math.random() * 0.45) * Math.max(w, h);
      s.className = "spark";
      s.style.setProperty("--x", Math.cos(a) * dist + "px");
      s.style.setProperty("--y", Math.sin(a) * dist + "px");
      s.style.setProperty("--d", (1.8 + Math.random() * 1.6) + "s");
      s.style.setProperty("--delay", (Math.random() * .6) + "s");
      var sz = 2 + Math.random() * 4;
      s.style.width = s.style.height = sz + "px";
      sparksBox.appendChild(s);
    }
    
  }

  /* ---------- falling flowers over the background ---------- */
  var fallBox = $("#falling");
  var PALETTE = [
    ["#f6d9d3", "#e3a7a6"], ["#fbefe6", "#ecc9bc"], ["#f2c6c0", "#c97a7f"],
    ["#f7e2c8", "#e2b48a"], ["#b4505d", "#7e1f2c"], ["#fbf4ea", "#e8d5c4"]
  ];
  var fallTimer = null;
  function dropOne(startY) {
    if (fallBox.childElementCount > 34) return;
    var d = document.createElement("span");
    var i = document.createElement("i");
    var kind = Math.random();
    var size = 9 + Math.random() * 12;
    d.className = "fl " + (kind < .22 ? "fl--blossom" : kind < .6 ? "fl--petal" : "fl--round");
    if (kind < .22) size += 4;
    var col = PALETTE[(Math.random() * PALETTE.length) | 0];
    i.style.background = "radial-gradient(circle at 30% 30%, " + col[0] + ", " + col[1] + ")";
    d.style.width = size + "px";
    d.style.height = size * (kind < .22 ? 1 : 1.25) + "px";
    d.style.left = Math.random() * 100 + "%";
    if (startY) d.style.top = startY + "vh";
    d.style.opacity = (.75 + Math.random() * .25).toFixed(2);
    d.style.setProperty("--sx", (25 + Math.random() * 60) * (Math.random() < .5 ? -1 : 1) + "px");
    i.style.setProperty("--r0", (Math.random() * 360 | 0) + "deg");
    i.style.setProperty("--r1", (Math.random() * 360 + 180 | 0) + "deg");
    var dur = 9 + Math.random() * 8;
    d.style.animationDuration = dur + "s";
    i.style.animationDuration = (1.6 + Math.random() * 2) + "s";
    d.appendChild(i);
    fallBox.appendChild(d);
    setTimeout(function () { d.remove(); }, dur * 1000 + 500);
  }
  function startFalling() {
    if (reduce || fallTimer) return;
    for (var k = 0; k < 10; k++) dropOne(Math.random() * 60 - 10);
    fallTimer = setInterval(function () { if (!document.hidden) dropOne(); }, 650);
  }

  function motes(n) {
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var m = document.createElement("span");
      m.className = "mote";
      m.style.setProperty("--x", (Math.random() - .5) * 260 + "px");
      m.style.setProperty("--y", -(120 + Math.random() * 380) + "px");
      m.style.setProperty("--d", (3 + Math.random() * 2.5) + "s");
      m.style.setProperty("--delay", (Math.random() * 2) + "s");
      sparksBox.appendChild(m);
    }
  }

  /* ---------- music ---------- */
  var audio = $("#bgm");
  var mBtn = $("#musicBtn");
  function startMusic() {
    if (!C.music) return;
    if (!audio.src) audio.src = C.music;
    try { audio.currentTime = C.musicStart || 0; } catch (e) {}
    var p = audio.play();
    mBtn.hidden = false;
    setMusicUI(true);
    if (p && p.catch) p.catch(function () { setMusicUI(false); });
  }
  function setMusicUI(on) {
    mBtn.classList.toggle("is-playing", on);
    mBtn.classList.toggle("is-paused", !on);
    mBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  }
  mBtn.addEventListener("click", function () {
    if (audio.paused) { audio.play(); setMusicUI(true); } else { audio.pause(); setMusicUI(false); }
  });

  /* ---------- load inner pages after the envelope ---------- */
  var assetsOn = false;
  function releaseAssets() {
    if (assetsOn) return; assetsOn = true;
    document.body.classList.add("assets");
    requestAnimationFrame(function () { if (typeof paintAll === "function") paintAll(); });
  }
  (function () {
    var m = getComputedStyle(cover).getPropertyValue("--env-img").match(/url\(["']?([^"')]+)/);
    if (!m) return releaseAssets();
    var img = new Image();
    img.onload = img.onerror = function () { setTimeout(releaseAssets, 300); };
    img.src = m[1];
    setTimeout(releaseAssets, 2500);
  })();

  /* ---------- tulle flaps: soft fabric pull-back ----------
     Each flap starts as the triangle from its screen edge to the seal. As it opens, its tip glides back
     toward the edge while the cut edge relaxes into a soft curve with a gentle ripple, and the fabric
     drifts outward and fades slightly: tulle being drawn back, not paper folding. */
  var FLAPS = ["t", "b", "l", "r"].map(function (k) { return { k: k, el: $(".lflap--" + k + " .lf--front"), box: $(".lflap--" + k) }; });
  function flapShape(k, p, time) {
    var W = window.innerWidth, H = window.innerHeight, cx = W / 2, cy = H / 2;
    var A, B, M;                                   // corners of the flap's edge, mid-point of that edge
    if (k === "t") { A = [-2, -2]; B = [W + 2, -2]; M = [cx, -2]; }
    if (k === "b") { A = [-2, H + 2]; B = [W + 2, H + 2]; M = [cx, H + 2]; }
    if (k === "l") { A = [-2, -2]; B = [-2, H + 2]; M = [-2, cy]; }
    if (k === "r") { A = [W + 2, -2]; B = [W + 2, H + 2]; M = [W + 2, cy]; }
    var tip = [cx + (M[0] - cx) * p, cy + (M[1] - cy) * p];
    var nx = (cx - M[0]), ny = (cy - M[1]), nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;   // inward normal
    var bow = nl * .16 * Math.sin(Math.PI * Math.min(p * 1.15, 1));                              // soft billow
    var pts = [], N = 22;
    for (var i = 0; i <= N; i++) {
      var u = i / N;
      // straight triangle edge through the tip (closed) ...
      var tx = u < .5 ? A[0] + (tip[0] - A[0]) * u * 2 : tip[0] + (B[0] - tip[0]) * (u - .5) * 2;
      var ty = u < .5 ? A[1] + (tip[1] - A[1]) * u * 2 : tip[1] + (B[1] - tip[1]) * (u - .5) * 2;
      // ... relaxing into a rounded curve
      var bx = A[0] + (B[0] - A[0]) * u, by = A[1] + (B[1] - A[1]) * u;
      var arch = Math.sin(Math.PI * u);
      var kx = bx + nx * (nl * (1 - p) * .9 * arch), ky = by + ny * (nl * (1 - p) * .9 * arch);
      var mix = Math.min(1, p * 1.6);
      var x = tx + (kx - tx) * mix, y = ty + (ky - ty) * mix;
      var ripple = Math.sin(u * Math.PI * 7 + time * 5.5) * 4 * Math.sin(Math.PI * p) * arch;
      x += nx * (bow * arch * .25 + ripple); y += ny * (bow * arch * .25 + ripple);
      pts.push(x.toFixed(1) + "px " + y.toFixed(1) + "px");
    }
    var poly = "polygon(" + A[0] + "px " + A[1] + "px, " + pts.join(", ") + ", " + B[0] + "px " + B[1] + "px)";
    var drift = -nl * .18 * p;                    // fabric drawn back toward its edge
    return { poly: poly, tr: "translate(" + (nx * drift).toFixed(1) + "px," + (ny * drift).toFixed(1) + "px)" };
  }
  function easeFabric(t) { return 1 - Math.pow(1 - t, 3) * (1 - t * .0); }   // ease-out: starts moving at once, settles softly
  var flapRAF = null;
  function runFlaps(order, dur, gap) {
    var t0 = performance.now();
    function frame(now) {
      var all = true, time = (now - t0) / 1000;
      FLAPS.forEach(function (f) {
        var i = order.indexOf(f.k), t = Math.max(0, Math.min(1, (now - t0 - i * gap) / dur));
        if (t < 1) all = false;
        var p = easeFabric(t), s = flapShape(f.k, p, time);
        f.el.style.clipPath = f.el.style.webkitClipPath = s.poly;
        f.el.style.transform = s.tr;
        f.el.style.opacity = (1 - Math.max(0, p - .7) / .3 * .9).toFixed(3);
        f.box.classList.toggle("is-done", t >= 1);
        if (f.k === "t") {                      // the wax seal rides up with the top flap
          var H2 = window.innerHeight / 2, dy = -H2 * 1.18 * p * .92;
          seal.style.transform = "translateY(" + dy.toFixed(1) + "px) scale(" + (1 - .12 * p).toFixed(3) + ")";
          seal.style.opacity = (1 - Math.max(0, p - .55) / .45).toFixed(3);
        }
      });
      flapRAF = all ? null : requestAnimationFrame(frame);
    }
    flapRAF = requestAnimationFrame(frame);
  }
  function resetFlaps() {
    if (flapRAF) cancelAnimationFrame(flapRAF); flapRAF = null;
    FLAPS.forEach(function (f) { f.el.style.clipPath = f.el.style.webkitClipPath = f.el.style.transform = f.el.style.opacity = ""; f.box.classList.remove("is-done"); });
  }

  /* ---------- opening sequence ---------- */
  var timers = [];
  function at(ms, fn) { timers.push(setTimeout(fn, reduce ? Math.min(ms, 400) : ms)); }

  function open() {
    if (cover.classList.contains("is-pressed")) return;
    releaseAssets();
    startMusic();
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
    cover.classList.add("is-pressed");                       // seal presses in
    at(300, function () {                                    // all four tulle flaps draw back together,
      cover.classList.add("is-open");                        // revealing the first page directly underneath
      document.body.classList.add("is-revealed");
      main.classList.add("is-shown");
      main.setAttribute("aria-hidden", "false");
      window.scrollTo(0, 0);
      if (reduce) { FLAPS.forEach(function (f) { f.box.classList.add("is-done"); }); return; }
      runFlaps(["t", "b", "l", "r"], 1900, 0);
    });
    at(2300, function () {
      cover.classList.add("is-gone");
      document.body.classList.remove("is-locked");
      startFalling();
    });
  }

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    cover.className = "cover";
    resetFlaps();
    seal.style.transform = seal.style.opacity = "";
    sparksBox.innerHTML = "";
    document.body.classList.remove("is-revealed");
    main.classList.remove("is-shown");
    main.setAttribute("aria-hidden", "true");
    document.body.classList.add("is-locked");
    window.scrollTo(0, 0);
  }

  /* ---------- countdown ---------- */
  (function () {
    var target = new Date(C.dateISO).getTime(), box = $("#countdown");
    if (!box || isNaN(target)) return;
    var els = {}; ["d", "h", "m", "s"].forEach(function (u) { els[u] = box.querySelector('[data-u="' + u + '"]'); });
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function set(u, v) { if (els[u].textContent !== v) { els[u].textContent = v; els[u].classList.remove("tick"); void els[u].offsetWidth; els[u].classList.add("tick"); } }
    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) {
        box.hidden = true; var d = $("#countDone"); d.textContent = C.countDone || "Today is the day"; d.hidden = false;
        clearInterval(timer); return;
      }
      var s = Math.floor(diff / 1000);
      set("d", String(Math.floor(s / 86400)).padStart(2, "0"));
      set("h", pad(Math.floor(s % 86400 / 3600)));
      set("m", pad(Math.floor(s % 3600 / 60)));
      set("s", pad(s % 60));
    }
    var timer = setInterval(tick, 1000); tick();
  })();

  /* ---------- Save the date: scratch cards ---------- */
  var MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  var ev = new Date(C.dateISO);
  $$('[data-t="monthShort"]').forEach(function (el) { el.textContent = C.monthShort || MONTHS[(+C.dateISO.slice(5, 7)) - 1]; });
  var scratches = $$("[data-scratch]");
  function foilPaint(cv) {
    var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width) return;
    var W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.dataset.painted && cv.width === W && cv.height === H) return;   // keep scratch progress (e.g. mobile URL bar resize)
    cv.width = W; cv.height = H; cv.dataset.painted = "1";
    var x = cv.getContext("2d", { willReadFrequently: true }), w = cv.width, h = cv.height;
    x.globalCompositeOperation = "source-over";
    var g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#f7e2a2"); g.addColorStop(.3, "#d4a649"); g.addColorStop(.5, "#fbeab0");
    g.addColorStop(.72, "#c18d34"); g.addColorStop(1, "#ecd08a");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (var i = 0; i < w * h / 90; i++) {           // glitter
      x.fillStyle = Math.random() < .5 ? "rgba(255,250,225,.55)" : "rgba(120,80,20,.25)";
      x.fillRect(Math.random() * w, Math.random() * h, dpr, dpr);
    }
    x.strokeStyle = "rgba(255,248,220,.7)"; x.lineWidth = 1.2 * dpr;
    var rr = Math.min(w, h) / 2 - 7 * dpr;
    x.beginPath();
    if (w > h * 1.5) { x.roundRect ? x.roundRect(7 * dpr, 7 * dpr, w - 14 * dpr, h - 14 * dpr, h) : x.rect(7 * dpr, 7 * dpr, w - 14 * dpr, h - 14 * dpr); }
    else x.arc(w / 2, h / 2, rr, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = "rgba(110,70,15,.75)"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "600 " + Math.round(Math.min(w, h) * .13) + "px Cinzel, serif";
    x.fillText("SCRATCH", w / 2, h / 2);
  }
  function revealed(fig) {
    if (fig.classList.contains("is-revealed")) return;
    fig.classList.add("is-revealed");
    var disc = fig.querySelector(".scratch__disc");
    if (!reduce) for (var i = 0; i < 14; i++) {
      var s = document.createElement("span"), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 50;
      s.className = "scratch-spark"; s.style.setProperty("--x", Math.cos(a) * d + "px"); s.style.setProperty("--y", Math.sin(a) * d + "px");
      fig.style.position = "relative"; fig.appendChild(s); setTimeout(function (n) { n.remove(); }, 1000, s);
    }
    if (scratches.every(function (f) { return f.classList.contains("is-revealed"); })) {
      var full = $("#dateFull");
      full.textContent = (C.dayName ? C.dayName + ", " : "") + C.day + " " + C.month + " " + C.year + "  ·  " + C.time;
      full.classList.add("is-in");
      if (typeof dropOne === "function") for (var k = 0; k < 18; k++) setTimeout(dropOne, k * 60);
    }
  }
  scratches.forEach(function (fig) {
    var cv = fig.querySelector(".scratch__foil"), x = cv.getContext("2d", { willReadFrequently: true }), down = false, last = null, moves = 0;
    function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    function cleared() {
      var d = x.getImageData(0, 0, cv.width, cv.height).data, n = 0, t = 0;
      for (var i = 3; i < d.length; i += 4 * 16) { t++; if (d[i] < 40) n++; }
      return n / t;
    }
    function scratchTo(p) {
      x.globalCompositeOperation = "destination-out";
      x.lineCap = x.lineJoin = "round"; x.lineWidth = Math.min(cv.width, cv.height) * .28;
      x.beginPath(); x.moveTo(last ? last[0] : p[0], last ? last[1] : p[1]); x.lineTo(p[0], p[1]); x.stroke();
      last = p;
      if (++moves % 6 === 0 && cleared() > .5) revealed(fig);
    }
    // listen on the whole figure so a swipe that starts just outside the circle still scratches
    fig.addEventListener("pointerdown", function (e) {
      if (fig.classList.contains("is-revealed")) return;
      down = true; last = null; fig.setPointerCapture(e.pointerId); scratchTo(pt(e)); e.preventDefault();
    });
    fig.addEventListener("pointermove", function (e) { if (down) scratchTo(pt(e)); });
    ["pointerup", "pointercancel"].forEach(function (t) { fig.addEventListener(t, function () { if (!down) return; down = false; if (cleared() > .5) revealed(fig); }); });
    fig.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); revealed(fig); } });
    fig.tabIndex = 0; fig.setAttribute("aria-label", fig.querySelector("figcaption").textContent + ": scratch to reveal (or press Enter)");
  });
  function paintAll() { scratches.forEach(function (f) { if (!f.classList.contains("is-revealed")) foilPaint(f.querySelector(".scratch__foil")); }); }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(paintAll);
  var rzT; window.addEventListener("resize", function () { clearTimeout(rzT); rzT = setTimeout(paintAll, 200); });

  /* ---------- venue + calendar links ---------- */
  var q = encodeURIComponent(C.mapQuery || C.venue);
  $("#lnkMaps").href = C.mapsUrl || "https://www.google.com/maps/search/?api=1&query=" + q;
  $("#lnkWaze").href = C.wazeUrl || "https://waze.com/ul?q=" + q + "&navigate=yes";
  function gcal(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  var end = new Date(ev.getTime() + (C.durationHours || 4) * 3600e3);
  $("#lnkCal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent((C.eventTitle || "Wedding Dinner") + " · " + C.groom + " & " + C.bride) +
    "&dates=" + gcal(ev) + "/" + gcal(end) +
    "&location=" + encodeURIComponent(C.venue + (C.venueNote ? " (" + C.venueNote + ")" : "")) +
    "&details=" + encodeURIComponent("We would be honoured by your presence.");

  /* ---------- gentle reveal as sections scroll into view ---------- */
  var revealEls = $$("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: .18, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  seal.addEventListener("click", open);
  cover.addEventListener("click", function (e) { if (!seal.contains(e.target)) open(); });
})();
