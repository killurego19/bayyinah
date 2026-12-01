/* GodAlone Quran — word-by-word highlight for the English / Tamil / Hindi voice.
   Additive: loaded after app.js, does not touch the app's own code. Uses the CSS Custom Highlight API,
   so it never changes the page's DOM (cannot interfere with React). Browsers without that API simply
   show no highlight. Remove the <script src="word-highlight.js"> line in index.html to switch it off. */
(function () {
  "use strict";
  if (!window.CSS || !CSS.highlights || typeof Highlight === "undefined") return;

  var st = document.createElement("style");
  st.textContent = "::highlight(gaword){background-color:rgba(243,215,122,.55);} ::highlight(gaarab){background-color:rgba(243,215,122,.7);color:inherit;}";
  document.head.appendChild(st);

  var SEL = { en: "p.verse-en", ta: "p.font-tamil", hi: "p.font-hindi" };
  var blobMap = new Map();
  var cur = null;
  var hooked = new WeakSet();
  var hl = new Highlight();
  CSS.highlights.set("gaword", hl);
  var hl2 = new Highlight();
  CSS.highlights.set("gaarab", hl2);
  var arab = null;

  var WRE; try { WRE = new RegExp("[^\\p{L}\\p{N}]", "gu"); } catch (e) { WRE = /[\s.,;:!?"'()\[\]*\-]/g; }

  function tokens(s) {
    var out = [], re = /[^\s*]+/g, m;
    while ((m = re.exec(s))) out.push({ w: m[0], s: m.index, e: m.index + m[0].length });
    return out;
  }
  function bounds(words) {
    var w = words.map(function (x) {
      var n = x.replace(WRE, "").length;
      var p = /[.!?।۔]$/.test(x) ? 4 : (/[,;:،]$/.test(x) ? 2.5 : 0);
      return Math.max(n, 0.6) + p;
    });
    var tot = w.reduce(function (a, b) { return a + b; }, 0), c = 0;
    return w.map(function (x) { c += x; return c / tot; });
  }

  function clear() {
    if (cur) { cancelAnimationFrame(cur.raf); cur.stop = true; }
    cur = null;
    hl.clear();
    if (arab) { cancelAnimationFrame(arab.raf); arab.stop = true; arab = null; }
    hl2.clear();
  }

  function locate(text, lang) {
    var sel = SEL[lang]; if (!sel) return null;
    var ct = tokens(String(text || ""));
    if (!ct.length) return null;
    var k = Math.min(4, ct.length), best = null, bestScore = Infinity;
    [].forEach.call(document.querySelectorAll(sel), function (p) {
      var pt = tokens(p.textContent), at = -1;
      for (var i = 0; i + ct.length <= pt.length && at < 0; i++) {
        var ok = true;
        for (var j = 0; j < k; j++) if (pt[i + j].w !== ct[j].w) { ok = false; break; }
        if (ok) for (var j2 = ct.length - 1; j2 >= Math.max(k, ct.length - 2); j2--) if (pt[i + j2].w !== ct[j2].w) { ok = false; break; }
        if (ok) at = i;
      }
      if (at < 0) return;
      var r = p.getBoundingClientRect(), mid = (r.top + r.bottom) / 2;
      var score = (r.height === 0 ? 1e9 : 0) + Math.abs(mid - innerHeight / 2);
      if (score < bestScore) { bestScore = score; best = { p: p, pt: pt, at: at }; }
    });
    if (!best) return null;
    var nodes = [], pos = 0, tw = document.createTreeWalker(best.p, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) { nodes.push({ n: n, s: pos, e: pos + n.nodeValue.length }); pos += n.nodeValue.length; }
    function at(off, end) {
      for (var i = 0; i < nodes.length; i++) if (off >= nodes[i].s && (end ? off <= nodes[i].e : off < nodes[i].e)) return { n: nodes[i].n, o: off - nodes[i].s };
      return null;
    }
    var ranges = [];
    for (var q = 0; q < ct.length; q++) {
      var w = best.pt[best.at + q], a = at(w.s, false), b = at(w.e, true);
      if (!a || !b) return null;
      var rg = document.createRange(); rg.setStart(a.n, a.o); rg.setEnd(b.n, b.o); ranges.push(rg);
    }
    return { ranges: ranges, words: ct.map(function (x) { return x.w; }), starts: ct.map(function (x) { return x.s; }) };
  }

  function show(i) {
    hl.clear();
    if (cur && cur.ranges[i]) hl.add(cur.ranges[i]);
  }

  function begin(info, mode) {
    clear();
    var loc = locate(info.text, info.lang); if (!loc) return null;
    cur = { ranges: loc.ranges, b: bounds(loc.words), starts: loc.starts, i: 0, mode: mode, raf: 0, stop: false };
    show(0);
    return cur;
  }

  function proxyInfo(src) {
    if (src.indexOf("tts-proxy.php") < 0) return null;
    try { var u = new URL(src, location.href); return { text: u.searchParams.get("q") || "", lang: (u.searchParams.get("tl") || "").slice(0, 2).toLowerCase() }; } catch (e) { return null; }
  }
  function arabSpans(sura, ayah) {
    var best = null, bs = Infinity;
    [].forEach.call(document.querySelectorAll(".ws-card"), function (c) {
      var vn = c.querySelector(".vnum"); if (!vn) return; var vt = vn.textContent.trim(); if (vt !== sura + ":" + ayah && !(vt.indexOf(":") < 0 && parseInt(vt, 10) === ayah)) return;
      var sp = c.querySelectorAll(".arabic-word"); if (!sp.length) return;
      var r = c.getBoundingClientRect(), sc = (r.height === 0 ? 1e9 : 0) + Math.abs((r.top + r.bottom) / 2 - innerHeight / 2);
      if (sc < bs) { bs = sc; best = sp; }
    });
    return best;
  }
  function attachArabic(el, sura, ayah) {
    clear();
    var spans = arabSpans(sura, ayah); if (!spans) return;
    var s = { raf: 0, stop: false, i: -1 }; arab = s;
    var key = sura + ":" + ayah;
    try { if (typeof segCache !== "undefined" && !(key in segCache) && typeof loadSegments === "function") loadSegments(sura, ayah); } catch (e) {}
    ["ended", "emptied", "error"].forEach(function (ev) { el.addEventListener(ev, function () { if (arab === s) clear(); }, { once: true }); });
    el.addEventListener("pause", function () { if (arab === s) cancelAnimationFrame(s.raf); }, { once: true });
    (function tick() {
      if (arab !== s || s.stop) return;
      var segs = null; try { segs = (typeof segCache !== "undefined") ? segCache[key] : null; } catch (e) {}
      var n = spans.length, i = -1;
      if (segs && segs.length) {
        var ms = el.currentTime * 1000, base = segs[0][0];
        for (var q = 0; q < segs.length; q++) { if (segs[q][2] <= ms) i = segs[q][0] - base; else break; }
        if (i < 0) i = 0;
      } else if (el.duration > 0 && isFinite(el.duration)) {
        i = Math.floor(el.currentTime / el.duration * n);
      }
      if (i >= n) i = n - 1;
      if (i >= 0 && i !== s.i) {
        s.i = i; hl2.clear();
        var rg = document.createRange(); rg.selectNodeContents(spans[i]); hl2.add(rg);
      }
      s.raf = requestAnimationFrame(tick);
    })();
  }
  function attach(el) {
    var src = el.currentSrc || el.src || "";
    var am = /quran[^\s]*?\/(\d{3})(\d{3})\.mp3(?:$|[?#])/.exec(src);
    if (am && +am[2] > 0) { attachArabic(el, +am[1], +am[2]); return; }
    var info = blobMap.get(src) || proxyInfo(src);
    if (!info || !SEL[info.lang]) { if (cur && cur.el !== el) clear(); return; }
    if (!hooked.has(el)) {
      hooked.add(el);
      ["ended", "emptied", "error"].forEach(function (ev) { el.addEventListener(ev, function () { if (cur && cur.el === el) clear(); }); });
      el.addEventListener("pause", function () { if (cur && cur.el === el) cancelAnimationFrame(cur.raf); });
    }
    var s = begin(info, "audio"); if (!s) return;
    s.el = el;
    (function tick() {
      if (cur !== s || s.stop) return;
      var d = el.duration, f = 0;
      if (d > 0 && isFinite(d)) f = (el.currentTime - 0.05) / Math.max(0.3, d - 0.1);
      var i = s.i;
      while (i > 0 && f <= s.b[i - 1]) i--;
      while (i < s.b.length - 1 && f > s.b[i]) i++;
      if (i !== s.i) { s.i = i; show(i); }
      s.raf = requestAnimationFrame(tick);
    })();
  }
  var P = HTMLMediaElement.prototype, origPlay = P.play;
  P.play = function () {
    var r = origPlay.apply(this, arguments);
    try { attach(this); } catch (e) {}
    return r;
  };

  var ss = window.speechSynthesis;
  if (ss && !ss.speak.__gaw) {
    var origSpeak = ss.speak;
    ss.speak = function (u) {
      try {
        var lang = String(u.lang || "").slice(0, 2).toLowerCase();
        if (SEL[lang]) {
          var s = begin({ text: u.text, lang: lang }, "speech");
          if (s) {
            u.addEventListener("boundary", function (e) {
              if (cur !== s || (e.name && e.name !== "word")) return;
              var i = 0; while (i < s.starts.length - 1 && s.starts[i + 1] <= e.charIndex) i++;
              if (i !== s.i) { s.i = i; show(i); }
            });
            ["end", "error"].forEach(function (ev) { u.addEventListener(ev, function () { if (cur === s) clear(); }); });
          }
        }
      } catch (e) {}
      return origSpeak.call(this, u);
    };
    ss.speak.__gaw = 1;
  }

  function wrapGetUrl() {
    var G = window.GodAloneTTS;
    if (!G || !G.prototype || typeof G.prototype.getUrl !== "function") return false;
    if (G.prototype.getUrl.__gaw) return true;
    var o = G.prototype.getUrl;
    var f = function (text, lang) {
      var p = o.apply(this, arguments);
      try {
        p.then(function (u) { if (u) blobMap.set(u, { text: String(text || ""), lang: String(lang || "en").toLowerCase() }); }, function () {});
      } catch (e) {}
      return p;
    };
    f.__gaw = 1;
    G.prototype.getUrl = f;
    return true;
  }
  if (!wrapGetUrl()) {
    var tries = 0, iv = setInterval(function () { if (wrapGetUrl() || ++tries > 40) clearInterval(iv); }, 500);
  }

  window.GodAloneWordHL = { locate: locate, clear: clear, _info: function () { return { blobs: blobMap.size, active: !!cur, arab: !!arab }; }, _arab: attachArabic };
})();

/* ===== Playback assist (added 2026-11-02) =====
   1) Auto-scroll: keeps the word / verse being read in view, even for very long verses
      and when several languages are shown together.
   2) Screen Wake Lock: keeps the screen on while audio or the voice is playing.
   Additive and self-contained (it only reads the highlights made above). Safe to delete this whole block. */
(function () {
  "use strict";
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* ---------- 1. keep the screen on while playing ---------- */
  var media = [], sentinel = null, pending = false, want = false, poll = 0;

  function isPlaying() {
    for (var i = media.length - 1; i >= 0; i--) { if (!media[i].paused && !media[i].ended) return true; }
    try { if (window.speechSynthesis && speechSynthesis.speaking && !speechSynthesis.paused) return true; } catch (e) {}
    return false;
  }
  function lockOn() {
    want = true;
    if (!poll) poll = setInterval(function () { if (!isPlaying()) lockOff(); }, 3000);
    if (sentinel || pending || !navigator.wakeLock || document.visibilityState !== "visible") return;
    pending = true;
    navigator.wakeLock.request("screen").then(function (s) {
      pending = false;
      if (!want) { try { s.release(); } catch (e) {} return; }
      sentinel = s;
      s.addEventListener("release", function () { if (sentinel === s) sentinel = null; });
    }, function () { pending = false; });
  }
  function lockOff() {
    want = false;
    if (poll) { clearInterval(poll); poll = 0; }
    if (sentinel) { var s = sentinel; sentinel = null; try { s.release(); } catch (e) {} }
    media = [];
  }
  function soon() { setTimeout(function () { if (!isPlaying()) lockOff(); }, 400); }
  function track(el) {
    if (media.indexOf(el) < 0) media.push(el);
    ["pause", "ended", "emptied", "error"].forEach(function (ev) { el.addEventListener(ev, soon); });
    el.addEventListener("playing", lockOn);
    lockOn();
  }

  var P = HTMLMediaElement.prototype, prevPlay = P.play;
  P.play = function () {
    var r = prevPlay.apply(this, arguments);
    try { track(this); } catch (e) {}
    return r;
  };
  var ss = window.speechSynthesis;
  if (ss && ss.speak) {
    var prevSpeak = ss.speak;
    ss.speak = function (u) {
      try { lockOn(); u.addEventListener("end", soon); u.addEventListener("error", soon); } catch (e) {}
      return prevSpeak.call(this, u);
    };
  }
  /* the browser drops the lock when the tab is hidden: take it again when the reader comes back */
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && want && !sentinel) lockOn();
  });

  /* ---------- 2. auto-scroll to the word being read ---------- */
  var hold = 0, target = null, lastAt = 0, followTimer = 0, seen = { gaword: null, gaarab: null };
  function userMoved() { hold = Date.now() + 5000; }            /* reader is scrolling by hand: leave them alone for 5 s */
  window.addEventListener("wheel", userMoved, { passive: true });
  window.addEventListener("touchmove", userMoved, { passive: true });
  window.addEventListener("keydown", function (e) {
    if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) userMoved();
  }, { passive: true });

  function scrollerOf(node) {
    var el = node && (node.nodeType === 1 ? node : node.parentElement);
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      var oy = getComputedStyle(el).overflowY;
      if ((oy === "auto" || oy === "scroll" || oy === "overlay") && el.scrollHeight > el.clientHeight + 4) return el;
    }
    return null;
  }
  function fixedAncestor(el) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      var p = getComputedStyle(el).position;
      if (p === "fixed" || p === "sticky") return el;
    }
    return null;
  }
  function insets() {                                            /* height of a fixed top bar / bottom player, if any */
    var vh = innerHeight, x = Math.round(innerWidth / 2), top = 0, bot = 0, a, b;
    try {
      a = fixedAncestor(document.elementFromPoint(x, 4));
      if (a) { b = a.getBoundingClientRect(); if (b.top <= 8 && b.bottom < vh * 0.45) top = b.bottom; }
      a = fixedAncestor(document.elementFromPoint(x, vh - 4));
      if (a) { b = a.getBoundingClientRect(); if (b.bottom >= vh - 8 && b.top > vh * 0.5) bot = vh - b.top; }
    } catch (e) {}
    return { top: top, bot: bot };
  }
  function step() {
    if (!target || Date.now() < hold || Date.now() - lastAt < 350) return;
    var r = target.getBoundingClientRect();
    if (!r.width && !r.height) return;
    var sc = scrollerOf(target.startContainer || target), area, ins = { top: 0, bot: 0 };
    if (sc) { var sr = sc.getBoundingClientRect(); area = { top: Math.max(0, sr.top), bottom: Math.min(innerHeight, sr.bottom) }; }
    else { ins = insets(); area = { top: 0, bottom: innerHeight }; }
    var zt = area.top + ins.top + 24, zb = area.bottom - ins.bot - 36;
    if (zb - zt < 80) return;
    if (r.top >= zt && r.bottom <= zb) return;                   /* already comfortably in view */
    var dy = r.top - (zt + (zb - zt) * 0.28);                     /* bring the word to about a quarter from the top */
    if (Math.abs(dy) < 4) return;
    lastAt = Date.now();
    var o = { top: dy, behavior: reduce ? "auto" : "smooth" };
    if (sc) sc.scrollBy(o); else window.scrollBy(o);
  }
  function follow(t) { target = t; step(); clearTimeout(followTimer); followTimer = setTimeout(step, 600); }

  function first(h) { if (!h) return null; var it = h.values().next(); return it.done ? null : it.value; }
  setInterval(function () {
    if (!window.CSS || !CSS.highlights) return;
    ["gaword", "gaarab"].forEach(function (k) {
      var r = first(CSS.highlights.get(k));
      if (r !== seen[k]) { seen[k] = r; if (r) follow(r); }
    });
  }, 120);

  window.GodAlonePlaybackAssist = {
    state: function () { return { locked: !!sentinel, want: want, playing: isPlaying(), tracked: media.length }; },
    follow: follow
  };
})();
