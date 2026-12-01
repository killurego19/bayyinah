/* Classic look for the Quran app — small behaviours that go with classic.css.
   1. Verse tools behind one "⋯" (tap to open on phones).
   2. Khatm journey grid folds into a thin gold bar with "View progress".
   3. Reading time on every chapter card.
   4. "Today's lesson" card on the Home page (read · quiz · reflect).
   Undo: remove its <script> line from /quran/index.html. */
(function () {
  "use strict";
  var host = location.hostname;
  var L = /kadavulmattum/.test(host) ? "ta" : (/ekkhuda/.test(host) ? "hi" : "en");
  var T = {
    en: { view: "View progress", hide: "Hide progress", min: function (m) { return "≈ " + m + " min read"; },
      lesson: "Today's lesson", mins: "about 5 minutes",
      s1: "Read 5 verses", s1b: "Continue from", s2: "Quiz yourself", s2b: "5 questions on Sura", s3: "Reflect", s3b: "Write one thought on a verse you read",
      done: "Alhamdulillah — today's lesson is complete.", mark: "Done" },
    ta: { view: "முன்னேற்றம் காண்க", hide: "மறை", min: function (m) { return "≈ " + m + " நிமிட வாசிப்பு"; },
      lesson: "இன்றைய பாடம்", mins: "சுமார் 5 நிமிடங்கள்",
      s1: "5 வசனங்கள் வாசிக்க", s1b: "இங்கிருந்து தொடர்க", s2: "வினாடி வினா", s2b: "5 கேள்விகள் · அத்தியாயம்", s3: "சிந்தனை", s3b: "வாசித்த ஒரு வசனத்தைப் பற்றி ஒரு சிந்தனை எழுதுக",
      done: "அல்ஹம்துலில்லாஹ் — இன்றைய பாடம் நிறைவடைந்தது.", mark: "முடிந்தது" },
    hi: { view: "प्रगति देखें", hide: "छिपाएँ", min: function (m) { return "≈ " + m + " मिनट पढ़ाई"; },
      lesson: "आज का सबक़", mins: "लगभग 5 मिनट",
      s1: "5 आयतें पढ़ें", s1b: "यहाँ से जारी रखें", s2: "क्विज़", s2b: "5 सवाल · सूरा", s3: "चिंतन", s3b: "पढ़ी हुई किसी आयत पर एक विचार लिखें",
      done: "अल्हम्दुलिल्लाह — आज का सबक़ पूरा हुआ।", mark: "हो गया" }
  }[L];

  try { document.documentElement.setAttribute("data-cl-lang", L); } catch (e) {}
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- 1. verse tools behind ⋯ ---------- */
  document.addEventListener("click", function (e) {
    var card = e.target.closest && e.target.closest('.ws-card[id^="v-"]');
    var open = document.querySelectorAll(".ws-card[data-cl-open]");
    for (var i = 0; i < open.length; i++) if (open[i] !== card) open[i].removeAttribute("data-cl-open");
    if (!card) return;
    var tools = card.firstElementChild && card.firstElementChild.lastElementChild;
    if (tools && e.target === tools && !card.hasAttribute("data-cl-open")) {
      card.setAttribute("data-cl-open", "");
      e.stopPropagation();
    }
  }, true);

  /* ---------- 2. Khatm grid → folded (khatm.js redraws its inside, so we only mark the card) ---------- */
  function foldKhatm() {
    var kh = document.getElementById("kh-card");
    if (!kh || kh.hasAttribute("data-cl-view")) return;
    kh.setAttribute("data-cl-view", T.view);
    kh.setAttribute("data-cl-hide", T.hide);
    if (ls("clKhOpen") === "1") kh.classList.add("cl-open");
  }
  document.addEventListener("click", function (e) {
    var kh = document.getElementById("kh-card");
    if (!kh || !kh.contains(e.target)) return;
    if (e.target === kh || (e.target.closest && e.target.closest(".kh-top"))) {
      kh.classList.toggle("cl-open");
      ls("clKhOpen", kh.classList.contains("cl-open") ? "1" : "0");
    }
  });

  /* ---------- 3. reading time on chapter cards ---------- */
  function readingTimes() {
    var VC = (typeof VERSE_COUNTS !== "undefined") ? VERSE_COUNTS : window.VERSE_COUNTS; if (!VC) return;
    var cards = document.querySelectorAll("main section .grid > div.ws-card");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var line = c.querySelector(".min-w-0 > div:last-child");
      if (!line || line.hasAttribute("data-cl-min")) continue;
      var m = /^\s*(\d{1,3})/.exec(c.textContent || "");
      if (!m) continue;
      var n = +m[1], v = VC[n - 1]; if (!v) continue;
      line.setAttribute("data-cl-min", T.min(Math.max(1, Math.round(v * 18 / 60))));
    }
  }

  /* ---------- 4. Today's lesson ---------- */
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function lessonState() {
    var raw = ls("clLesson"); var s = null;
    try { s = JSON.parse(raw || "null"); } catch (e) { s = null; }
    if (!s || s.d !== today()) s = { d: today(), r: 0, q: 0, f: 0 };
    return s;
  }
  function saveLesson(s) { ls("clLesson", JSON.stringify(s)); }
  function currentPlace() {
    var cont = document.querySelector("main > section.mt-5 button");
    var m = cont && /(\d{1,3}):(\d{1,3})/.exec(cont.textContent || "");
    return m ? { s: +m[1], a: +m[2], btn: cont } : { s: 1, a: 1, btn: null };
  }
  function lesson() {
    var votd = document.querySelector("main > section.ga-votd");
    if (!votd) return;
    var anchor = document.querySelector("main > section.mt-7") || votd.nextSibling;
    var old = document.getElementById("cl-lesson");
    if (old && old.nextElementSibling === anchor) { paint(old); return; }
    if (old) old.remove();
    var sec = document.createElement("section");
    sec.id = "cl-lesson";
    sec.innerHTML =
      '<div class="cl-l-head"><div><div class="cl-l-eyebrow">' + T.lesson + '</div><div class="cl-l-sub">' + T.mins + '</div></div><div class="cl-l-ring" aria-hidden="true"><span>0/3</span></div></div>' +
      '<ol class="cl-l-steps">' +
      '<li data-k="r"><button type="button" class="cl-l-btn"><span class="cl-l-dot"></span><span class="cl-l-txt"><b>' + T.s1 + '</b><small></small></span></button></li>' +
      '<li data-k="q"><button type="button" class="cl-l-btn"><span class="cl-l-dot"></span><span class="cl-l-txt"><b>' + T.s2 + '</b><small></small></span></button></li>' +
      '<li data-k="f"><button type="button" class="cl-l-btn"><span class="cl-l-dot"></span><span class="cl-l-txt"><b>' + T.s3 + '</b><small>' + T.s3b + '</small></span></button></li>' +
      '</ol><p class="cl-l-done" hidden>' + T.done + '</p>';
    votd.parentNode.insertBefore(sec, anchor);
    sec.addEventListener("click", function (e) {
      var li = e.target.closest("li[data-k]"); if (!li) return;
      var k = li.getAttribute("data-k"), s = lessonState(), p = currentPlace();
      if (k === "r") { if (p.btn) p.btn.click(); else if (window.__qp) window.__qp.go(p.s, p.a); }
      if (k === "q" && typeof window.__openQuiz === "function") window.__openQuiz(p.s);
      s[k] = 1; saveLesson(s); paint(sec);
    });
    paint(sec);
  }
  function paint(sec) {
    var s = lessonState(), p = currentPlace(), n = s.r + s.q + s.f;
    sec.querySelector('[data-k="r"] small').textContent = T.s1b + " " + p.s + ":" + p.a;
    sec.querySelector('[data-k="q"] small').textContent = T.s2b + " " + p.s;
    ["r", "q", "f"].forEach(function (k) { sec.querySelector('[data-k="' + k + '"]').classList.toggle("on", !!s[k]); });
    sec.querySelector(".cl-l-ring span").textContent = n + "/3";
    sec.querySelector(".cl-l-ring").style.setProperty("--p", (n / 3 * 100) + "%");
    sec.querySelector(".cl-l-done").hidden = n < 3;
  }

  /* ---------- run ---------- */
  var busy = false;
  function tick() {
    if (busy) return; busy = true;
    setTimeout(function () {
      busy = false;
      try { foldKhatm(); } catch (e) {}
      try { readingTimes(); } catch (e) {}
    }, 60);
  }
  function start() {
    tick();
    new MutationObserver(tick).observe(document.body, { childList: true, subtree: true });
    setInterval(tick, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
