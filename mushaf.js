/* Mushaf look for the "Reading" view (18 Nov 2026).
   Paper page with an ornamental frame, Basmalah centred on its own line, ornate verse
   medallions with Arabic-Indic numerals, and a tap on a medallion shows that verse's
   translation. Only changes the look; remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  var rosette = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#b3902e" stroke-width="3.2">' +
    '<rect x="21" y="21" width="58" height="58" rx="4"/>' +
    '<rect x="21" y="21" width="58" height="58" rx="4" transform="rotate(45 50 50)"/>' +
    '<circle cx="50" cy="50" r="27" stroke-width="2.4" fill="#b3902e" fill-opacity=".10"/>' +
    '<circle cx="50" cy="50" r="31" stroke-width="1.2" stroke-dasharray="2 4"/></svg>');

  var css =
    ".mus-page{position:relative;background:linear-gradient(180deg,#fffaf0,#fbf3e2)!important;" +
    "border:1px solid color-mix(in srgb,var(--gold) 55%,transparent)!important;" +
    "box-shadow:0 1px 0 #fff inset,0 10px 30px rgba(120,90,30,.10)!important;padding-top:2.6rem!important;padding-bottom:2.6rem!important}" +
    "html.dark .mus-page{background:linear-gradient(180deg,#1d1a14,#17150f)!important}" +
    ".mus-page::before{content:'';position:absolute;inset:10px;border:3px double color-mix(in srgb,var(--gold) 70%,transparent);" +
    "border-radius:14px;pointer-events:none}" +
    ".mus-page::after{content:'';position:absolute;left:50%;top:3px;width:120px;height:14px;transform:translateX(-50%);" +
    "background:radial-gradient(circle,var(--gold) 2.5px,transparent 3px) center/14px 14px repeat-x;opacity:.7;pointer-events:none}" +
    ".mus-text{text-align:justify!important;text-align-last:center}" +
    "html.dark .mus-text{color:#efe6cf!important}" +
    ".mus-bas-end::after{content:'';display:block;height:.15em}" +
    ".mus-page .vnum-inline{font-size:0!important;display:inline-grid!important;place-items:center;vertical-align:middle;" +
    "width:var(--mus-m,30px)!important;height:var(--mus-m,30px)!important;margin:0 .12em!important;padding:0!important;" +
    "border:none!important;border-radius:0!important;background:url(\"" + rosette + "\") center/contain no-repeat!important;" +
    "cursor:pointer;transition:transform .15s ease}" +
    ".mus-page .vnum-inline::after{content:attr(data-ar);font-family:'UthmanicHafs','Scheherazade New',serif;" +
    "font-size:var(--mus-f,14px);line-height:1;color:color-mix(in srgb,var(--gold) 80%,var(--ink));font-weight:700}" +
    ".mus-page .vnum-inline:hover{transform:scale(1.12)}" +
    ".mus-page .vnum-inline.mus-on{filter:drop-shadow(0 0 6px color-mix(in srgb,var(--gold) 70%,transparent))}" +
    "#mus-pop{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;width:min(560px,calc(100vw - 24px));" +
    "max-height:55vh;overflow:auto;background:var(--bg-soft);color:var(--ink);border:1px solid color-mix(in srgb,var(--gold) 50%,transparent);" +
    "border-radius:18px;box-shadow:var(--shadow-lg);padding:16px 18px 14px;animation:musUp .2s ease both}" +
    "@keyframes musUp{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}" +
    "#mus-pop .mp-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:12px;font-weight:700;" +
    "letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}" +
    "#mus-pop .mp-x{background:none;border:none;font-size:22px;line-height:1;color:var(--muted);cursor:pointer;padding:0 4px}" +
    "#mus-pop p{margin:0 0 8px;font-size:15.5px;line-height:1.6}" +
    "#mus-pop p.ta{font-family:'Noto Sans Tamil',sans-serif;font-size:15px}" +
    "#mus-pop p.hi{font-family:'Noto Sans Devanagari',sans-serif;font-size:15.5px}";
  var st = document.createElement("style"); st.id = "mushaf-css"; st.textContent = css; document.head.appendChild(st);

  function surahNo() {
    var eb = document.querySelectorAll("main .eyebrow");
    for (var i = 0; i < eb.length; i++) { var m = /chapter\s+(\d+)/i.exec(eb[i].textContent); if (m) return +m[1]; }
    return 0;
  }

  function mark() {
    var nums = document.querySelectorAll("main .vnum-inline");
    if (!nums.length) return;
    var text = nums[0].parentElement; if (!text) return;
    var page = text.closest(".ws-card"); if (!page) return;
    page.classList.add("mus-page"); text.classList.add("mus-text");
    var fs = parseFloat(getComputedStyle(text).fontSize) || 32;
    text.style.setProperty("--mus-m", Math.round(fs * 1.15) + "px");
    text.style.setProperty("--mus-f", Math.round(fs * 0.5) + "px");
    for (var i = 0; i < nums.length; i++) {
      var n = nums[i].textContent.trim();
      if (n && nums[i].getAttribute("data-n") !== n) { nums[i].setAttribute("data-n", n); nums[i].setAttribute("data-ar", arNum(n)); }
      if (!nums[i].getAttribute("aria-label")) nums[i].setAttribute("aria-label", "Verse " + n + " — tap for translation");
    }
    /* Basmalah on its own line: 4 words before verse 1's words (not in Sura 1 or 9). */
    var kids = text.children;
    if (kids.length > 5 && kids[0].classList.contains("arabic-word") && /^بِسْمِ/.test(kids[0].textContent.trim()) &&
        !kids[4].classList.contains("vnum-inline") && !kids[3].classList.contains("mus-bas-end")) {
      kids[3].classList.add("mus-bas-end");
    }
  }

  var pending = false;
  new MutationObserver(function () {
    if (pending) return; pending = true;
    requestAnimationFrame(function () { pending = false; mark(); });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener("DOMContentLoaded", mark); mark();

  /* ---- tap a medallion → translation ---- */
  var data = null, loading = null;
  function getData() {
    if (data) return Promise.resolve(data);
    if (!loading) loading = fetch("quran-data.json").then(function (r) { return r.json(); }).then(function (d) {
      data = {}; for (var i = 0; i < d.length; i++) data[d[i].Surah + ":" + d[i].Ayah] = d[i]; return data;
    });
    return loading;
  }
  function langs() { try { return JSON.parse(localStorage.getItem("quranLangs")) || {}; } catch (e) { return {}; } }
  function esc(s) { return String(s || "").replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function close() {
    var p = document.getElementById("mus-pop"); if (p) p.remove();
    var on = document.querySelectorAll(".vnum-inline.mus-on"); for (var i = 0; i < on.length; i++) on[i].classList.remove("mus-on");
  }
  function show(el) {
    var s = surahNo(), a = +el.getAttribute("data-n"); if (!s || !a) return;
    close(); el.classList.add("mus-on");
    var p = document.createElement("div"); p.id = "mus-pop"; p.setAttribute("role", "dialog");
    p.innerHTML = '<div class="mp-h"><span>' + s + ":" + a + '</span><button class="mp-x" aria-label="Close">×</button></div><p>…</p>';
    document.body.appendChild(p);
    p.querySelector(".mp-x").addEventListener("click", close);
    getData().then(function (d) {
      var v = d[s + ":" + a]; if (!v || !document.body.contains(p)) return;
      var L = langs(), out = "";
      if (L.en || (!L.ta && !L.hi)) out += "<p>" + esc(v.English) + "</p>";
      if (L.ta && v.Tamil) out += '<p class="ta">' + esc(v.Tamil) + "</p>";
      if (L.hi && v.Hindi) out += '<p class="hi">' + esc(v.Hindi) + "</p>";
      p.innerHTML = '<div class="mp-h"><span>' + s + ":" + a + '</span><button class="mp-x" aria-label="Close">×</button></div>' + out;
      p.querySelector(".mp-x").addEventListener("click", close);
    });
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var n = t.closest(".mus-page .vnum-inline");
    if (n) { ev.preventDefault(); ev.stopPropagation(); if (n.classList.contains("mus-on")) close(); else show(n); return; }
    if (!t.closest("#mus-pop")) close();
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
})();
