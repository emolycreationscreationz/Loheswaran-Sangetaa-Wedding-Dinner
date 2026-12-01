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
  var monoText = $$(".seal__mono text");
  if (mono[0]) { monoText[0].textContent = monoText[1].textContent = mono[0]; }
  if (mono[1]) { monoText[3].textContent = monoText[4].textContent = mono[1]; }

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
     Points are measured in the original image pixels:
     seal = centre + radius of the printed seal, tl/tr = where the top flap's seams meet the top edge. */
  var ENVELOPES = {
    portrait:  { w: 286,  h: 512, seal: [143, 249, 52], tl: [0, 0],   tr: [286, 0] },
    landscape: { w: 1376, h: 768, seal: [688, 386, 75], tl: [488, 0], tr: [890, 0] }
  };
  function layoutEnvelope() {
    var W = window.innerWidth, H = window.innerHeight;
    var E = W / H >= 1 ? ENVELOPES.landscape : ENVELOPES.portrait;  // same rule as the CSS media query
    var s = Math.max(W / E.w, H / E.h);                               // background-size: cover
    var ox = (W - E.w * s) / 2, oy = (H - E.h * s) / 2;               // background-position: center
    var X = function (x) { return ox + x * s; }, Y = function (y) { return oy + y * s; };
    var cx = X(E.seal[0]), cy = Y(E.seal[1]);
    var tlx = X(E.tl[0]), tly = Y(E.tl[1]), trx = X(E.tr[0]), try_ = Y(E.tr[1]);
    var st = cover.style;
    st.setProperty("--cx", cx + "px");
    st.setProperty("--cy", cy + "px");
    st.setProperty("--tlx", tlx + "px");
    st.setProperty("--tly", tly + "px");
    st.setProperty("--trx", trx + "px");
    st.setProperty("--try", try_ + "px");
    st.setProperty("--seal-d", E.seal[2] * 2 * s * 1.3 + "px");       // the SVG wax fills ~83% of its box
    $("#edgeTop").setAttribute("d", "M" + tlx + " " + tly + "L" + cx + " " + cy + "L" + trx + " " + try_);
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
    setTimeout(function () { sparksBox.innerHTML = ""; }, 5000);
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
    cover.classList.add("is-pressed");                                  // seal presses, seams glow
    at(450, function () { cover.classList.add("is-open"); });             // top flap lifts, light pours out
    at(1300, function () { sparks(26); });
    at(3300, function () { cover.classList.add("is-flash"); });         // golden-white flash
    at(4700, function () {
      main.classList.add("is-shown");
      startFalling();
      main.setAttribute("aria-hidden", "false");
      cover.classList.add("is-gone");
      document.body.classList.remove("is-locked");
      window.scrollTo(0, 0);
    });
  }

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    cover.className = "cover";
    main.classList.remove("is-shown");
    main.setAttribute("aria-hidden", "true");
    document.body.classList.add("is-locked");
    window.scrollTo(0, 0);
  }

  seal.addEventListener("click", open);
  cover.addEventListener("click", function (e) { if (!seal.contains(e.target)) open(); });
  $("#replay").addEventListener("click", reset);
})();
