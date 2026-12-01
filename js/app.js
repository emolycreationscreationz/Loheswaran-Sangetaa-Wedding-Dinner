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
     All points are in the original image's pixels:
       seal = centre + radius of the seal   tip = bottom point of the top flap
       tl/tr = where the top flap's edges leave the picture
       seams = other gold cords that light up (each drawn from its first point outward) */
  var ENVELOPES = {
    // Measured from the photos (gold cord centre lines fitted from the pixels).
    // tip/tl/tr: where the top flap is cut — just below its cords, so the cords lift with the flap.
    // glowTop: centre line of the top flap's two cords [meeting point, left end, right end].
    // seams: the other cords, each [start, end]. cord: cord thickness.
    portrait: {
      w: 1116, h: 2000, seal: [570, 975, 196], cord: 8,
      tip: [556.9, 981.3], tl: [-27.5, 0], tr: [1135.6, 0],
      glowTop: [[556.9, 963.6], [-17.0, 0], [1125.2, 0]],
      seams: [[[556.9, 963.6], [241.1, 1500], [-10.0, 2000]], [[556.9, 963.6], [896, 1500], [1171.9, 2000]]]
    },
    landscape: {
      w: 2000, h: 1116, seal: [998, 564, 106], cord: 13,
      tip: [999.8, 707.1], tl: [25.0, 0], tr: [1989.9, 0],
      glowTop: [[999.8, 697.2], [38.6, 0], [1976.1, 0]],
      seams: [[[790, 545], [0, 1087.6]], [[1214.1, 544.1], [2000, 1084.4]]]
    }
  };
  var SVGNS = "http://www.w3.org/2000/svg";
  function seamPath(svg, d) {
    var p = document.createElementNS(SVGNS, "path");
    p.setAttribute("class", "seam");
    p.setAttribute("d", d);
    svg.appendChild(p);
    var len = Math.ceil(p.getTotalLength ? p.getTotalLength() : 3000) + 2;
    p.style.setProperty("--len", len);
  }
  function layoutEnvelope() {
    var W = window.innerWidth, H = window.innerHeight;
    var E = W / H >= 1 ? ENVELOPES.landscape : ENVELOPES.portrait;  // same rule as the CSS media query
    // Place the photo so its seal sits exactly in the middle of the screen, scaled just enough
    // that the picture still covers every edge.
    var sx = E.seal[0], sy = E.seal[1];
    var s = Math.max(W / E.w, H / E.h,
                     W / (2 * sx), W / (2 * (E.w - sx)),
                     H / (2 * sy), H / (2 * (E.h - sy)));
    var ox = W / 2 - sx * s, oy = H / 2 - sy * s;
    var P = function (pt) { return [ox + pt[0] * s, oy + pt[1] * s]; };
    var c = P(E.seal), t = P(E.tip), tl = P(E.tl), tr = P(E.tr);
    var st = cover.style;
    st.setProperty("--bg-size", E.w * s + "px " + E.h * s + "px");
    st.setProperty("--bg-pos", ox + "px " + oy + "px");
    st.setProperty("--cx", c[0] + "px");
    st.setProperty("--cy", c[1] + "px");
    st.setProperty("--tx", t[0] + "px");
    st.setProperty("--ty", t[1] + "px");
    st.setProperty("--tlx", tl[0] + "px");
    st.setProperty("--tly", tl[1] + "px");
    st.setProperty("--trx", tr[0] + "px");
    st.setProperty("--try", tr[1] + "px");
    st.setProperty("--seam-w", Math.max(1.6, E.cord * s * .42) + "px");
    st.setProperty("--seal-d", E.seal[2] * 2 * s * 1.3 + "px");       // the SVG wax fills ~83% of its box
    var top = $("#seamsTop"), base = $("#seamsBase");
    top.innerHTML = ""; base.innerHTML = "";
    var g = E.glowTop.map(P);
    seamPath(top, "M" + g[0] + "L" + g[1]);
    seamPath(top, "M" + g[0] + "L" + g[2]);
    E.seams.forEach(function (sm) { seamPath(base, "M" + sm.map(P).join("L")); });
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
    var m = getComputedStyle($(".env-base")).getPropertyValue("--env-img").match(/url\(["']?([^"')]+)/);
    if (!m) return releaseAssets();
    var img = new Image();
    img.onload = img.onerror = function () { setTimeout(releaseAssets, 300); };
    img.src = m[1];
    setTimeout(releaseAssets, 2500);
  })();

  /* ---------- opening sequence ---------- */
  var timers = [];
  function at(ms, fn) { timers.push(setTimeout(fn, reduce ? Math.min(ms, 400) : ms)); }

  function open() {
    if (cover.classList.contains("is-pressed")) return;
    releaseAssets();
    startMusic();
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
    cover.classList.add("is-pressed");                             // seal glows, light runs along the cords
    at(900, function () { cover.classList.add("is-open"); });      // top flap lifts, warm light pours out
    at(1500, function () { motes(30); });
    at(3500, function () { cover.classList.add("is-through"); });  // envelope falls away, we move into the painting
    at(4900, function () {
      document.body.classList.add("is-revealed");
      main.classList.add("is-shown");
      main.setAttribute("aria-hidden", "false");
      startFalling();
      document.body.classList.remove("is-locked");
      window.scrollTo(0, 0);
    });
    at(5150, function () { cover.classList.add("is-gone"); });  // cross-fade: same photo underneath, countdown fades in
  }

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    cover.className = "cover";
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
