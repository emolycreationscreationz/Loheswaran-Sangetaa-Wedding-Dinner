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

  /* ---------- satin envelope: the full image, never cropped ----------
     Image is 768x1376; the medallion's box (incl. padding) is 222,358 - 546,810. */
  var ENV = { w: 768, h: 1376, logo: [222, 358, 546, 810] };
  function layoutEnvelope() {
    var W = window.innerWidth, H = window.innerHeight;
    var s = Math.min(W / ENV.w, H / ENV.h);                     // contain: whole envelope always visible
    var ox = (W - ENV.w * s) / 2, oy = (H - ENV.h * s) / 2;
    var st = cover.style;
    st.setProperty("--ex", ox + "px"); st.setProperty("--ey", oy + "px");
    st.setProperty("--ew", ENV.w * s + "px"); st.setProperty("--eh", ENV.h * s + "px");
    st.setProperty("--lx", ox + ENV.logo[0] * s + "px"); st.setProperty("--ly", oy + ENV.logo[1] * s + "px");
    st.setProperty("--lw", (ENV.logo[2] - ENV.logo[0]) * s + "px"); st.setProperty("--lh", (ENV.logo[3] - ENV.logo[1]) * s + "px");
  }
  layoutEnvelope();
  window.addEventListener("resize", layoutEnvelope);

  /* magic sparkles where the logo disappears */
  function magic(n) {
    if (reduce) return;
    var r = $("#seal").getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .4;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span"), a = Math.random() * Math.PI * 2, d = 30 + Math.random() * r.width * .9;
      s.className = "star";
      s.style.setProperty("--sx0", cx + (Math.random() - .5) * r.width * .5 + "px");
      s.style.setProperty("--sy0", cy + (Math.random() - .5) * r.height * .5 + "px");
      s.style.setProperty("--x", Math.cos(a) * d + "px");
      s.style.setProperty("--y", Math.sin(a) * d - 40 + "px");
      s.style.setProperty("--sz", (3 + Math.random() * 4) + "px");
      s.style.setProperty("--d", (1.1 + Math.random() * 1.1) + "s");
      s.style.setProperty("--delay", (Math.random() * .5) + "s");
      sparksBox.appendChild(s);
    }
  }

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
    return;   // petal shower removed for the lace theme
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
    var img = new Image();
    img.onload = img.onerror = function () { setTimeout(releaseAssets, 300); };
    img.src = "assets/images/satin-env.webp";
    setTimeout(releaseAssets, 2500);
  })();

  /* ---------- opening sequence ---------- */
  var timers = [];
  function at(ms, fn) { timers.push(setTimeout(fn, reduce ? Math.min(ms, 400) : ms)); }

  function finishOpening() {
    if (cover.classList.contains("is-fade13")) return;
    var nv = $("#namesVideo"); if (nv) { try { nv.currentTime = 0; var q = nv.play(); if (q && q.catch) q.catch(function () {}); } catch (e) {} }
    document.body.classList.add("is-revealed");
    main.classList.add("is-shown");
    main.setAttribute("aria-hidden", "false");
    window.scrollTo(0, 0);
    cover.classList.add("is-fade13", "is-open");
    at(1200, function () { cover.classList.add("is-gone"); document.body.classList.remove("is-locked"); });
  }
  function open() {
    if (cover.classList.contains("is-tap")) return;
    releaseAssets();
    startMusic();
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
    var nv0 = $("#namesVideo"); if (nv0) { var q0 = nv0.play(); if (q0 && q0.then) q0.then(function () { nv0.pause(); nv0.currentTime = 0; }).catch(function () {}); }
    cover.classList.add("is-tap", "is-glow");                           // gold glow passes across the flowers
    at(1700, function () { cover.classList.add("is-spin"); });          // logo floats and turns once
    at(3100, function () { cover.classList.add("is-dust"); magic(30); });   // ...and disappears in gold dust
    at(3400, function () { cover.classList.add("is-top13"); });         // top flap opens
    at(4400, function () { cover.classList.add("is-sides13"); });       // then left, right and bottom open together
    at(6300, finishOpening);                                            // fully open envelope fades into the invitation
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

  /* ---------- flowing site: gold dust, seam lines, gentle parallax ---------- */
  (function () {
    if (reduce) return;
    var box = $("#motes");
    if (box) for (var i = 0; i < 16; i++) {
      var m = document.createElement("i");
      m.className = "mote2";
      m.style.left = Math.random() * 100 + "%";
      m.style.setProperty("--s", (2 + Math.random() * 3.5) + "px");
      m.style.setProperty("--x", (Math.random() - .5) * 120 + "px");
      m.style.setProperty("--d", (14 + Math.random() * 12) + "s");
      m.style.setProperty("--dl", (-Math.random() * 24) + "s");
      box.appendChild(m);
    }
    var flows = $$(".flow");
    if ("IntersectionObserver" in window) {
      var fo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); fo.unobserve(e.target); } }); }, { rootMargin: "0px 0px -15% 0px" });
      flows.forEach(function (f) { fo.observe(f); });
    } else flows.forEach(function (f) { f.classList.add("is-in"); });
    var photo = $(".yes .yesart__photo"), ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking || !photo) return; ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        photo.style.transform = "translateX(-50%) translateY(" + (y * .25).toFixed(1) + "px) scale(" + (1 + y / window.innerHeight * .04).toFixed(3) + ")";
        ticking = false;
      });
    }, { passive: true });
  })();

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
