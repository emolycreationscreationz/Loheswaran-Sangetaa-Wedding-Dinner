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
      seams: [[[553, 879], [-10.0, 2000]], [[553, 879], [1171.9, 2000]]]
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
    E.seams.forEach(function (sm) { seamPath(base, "M" + P(sm[0]) + "L" + P(sm[1])); });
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

  /* ---------- opening sequence ---------- */
  var timers = [];
  function at(ms, fn) { timers.push(setTimeout(fn, reduce ? Math.min(ms, 400) : ms)); }

  function open() {
    if (cover.classList.contains("is-pressed")) return;
    startMusic();
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
    cover.classList.add("is-pressed");                             // seal glows, light runs along the cords
    at(900, function () { cover.classList.add("is-open"); });      // top flap lifts, warm light pours out
    at(1500, function () { motes(30); });
    at(3500, function () { cover.classList.add("is-through"); });  // envelope falls away, we move into the painting
    at(5300, function () {
      document.body.classList.add("is-revealed");
      main.classList.add("is-shown");
      main.setAttribute("aria-hidden", "false");
      startFalling();
      document.body.classList.remove("is-locked");
      window.scrollTo(0, 0);
    });
    at(6600, function () { cover.classList.add("is-gone"); });  // only after the page underneath is fully shown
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
  $("#replay").addEventListener("click", reset);
})();
