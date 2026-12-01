/* GodAlone Quran — a colour for every sura (added 2026-11-03).
   Each of the 114 suras gets its own hue. The app marks sura-related elements with data-n="<sura number>"
   (sidebar rows, home cards, the reader page) and this file turns that into colour, in both day and night mode:
   coloured sura titles, header glow, verse-card accents, sidebar badges, plus a slim reading-progress bar.
   Purely visual and additive — remove the <script> line (and this file) to switch it off. */
(function () {
  "use strict";

  /* ---------- one hue per sura (golden-angle spacing keeps neighbours clearly different) ---------- */
  function hue(n) { return Math.round((n * 137.508 + 24) % 360); }
  function lightL(h) { return (h >= 38 && h <= 105) ? 29 : (h >= 160 && h <= 200 ? 31 : 37); }   /* yellow/green hues need to be darker in day mode */

  var css = "";
  for (var i = 1; i <= 114; i++) {
    var hh = hue(i);
    css += '[data-n="' + i + '"]{--sh:' + hh + ';--sl:' + lightL(hh) + '%}';
  }
  css +=
    "[data-n]{--sc:hsl(var(--sh) 66% var(--sl));--sc-mid:hsl(var(--sh) 66% 47%);--sc-soft:hsl(var(--sh) 85% 95%);--sc-line:hsl(var(--sh) 58% 72%);--sc-wash:hsl(var(--sh) 85% 62% / .20)}" +
    ".dark [data-n]{--sc:hsl(var(--sh) 85% 77%);--sc-mid:hsl(var(--sh) 72% 62%);--sc-soft:hsl(var(--sh) 45% 17%);--sc-line:hsl(var(--sh) 45% 34%);--sc-wash:hsl(var(--sh) 75% 50% / .24)}" +

    /* ---------- home page: chapter cards ---------- */
    ".ws-card.ws-card-hover:has(.chip-num)[data-n]{--tint:var(--sc-mid)}" +
    ".ws-card:has(.chip-num)[data-n] .font-arabic{color:var(--sc)!important;text-shadow:none}" +
    ".ws-card:has(.chip-num)[data-n] .font-semibold{color:var(--sc)}" +
    ".ws-card:has(.chip-num)[data-n] .chip-num{border-color:var(--sc-line);background:var(--sc-soft)}" +
    ".ws-card:has(.chip-num)[data-n] .chip-num span{color:var(--sc)}" +
    "button.w-full.justify-between>span.flex>span[class~=hidden]{display:none!important}" +          /* old Meccan/Medinan dots: the emblems now show that */

    /* ---------- sidebar chapter list ---------- */
    ".chap-row[data-n] .chap-badge{border:1px solid var(--sc-line);background:var(--sc-soft);color:var(--sc)}" +
    ".chap-row[data-n] .flex-1>.block:first-child{color:var(--sc)!important}" +
    ".chap-row.cur[data-n]{background:var(--sc-soft);border-color:var(--sc-line)}" +

    /* ---------- reader: chapter header ---------- */
    "main[data-n] section.ws-card.rounded-3xl:has(.icon-btn[title=\"Previous chapter\"]){border-top:4px solid var(--sc-mid);" +
      "background-image:radial-gradient(120% 90% at 50% 0%,var(--sc-wash) 0%,transparent 64%),var(--pattern)}" +
    "main[data-n] section.ws-card.rounded-3xl:has(.icon-btn[title=\"Previous chapter\"]) .font-arabic{color:var(--sc)!important;text-shadow:0 2px 0 var(--sc-wash)}" +
    "main[data-n] section.ws-card.rounded-3xl:has(.icon-btn[title=\"Previous chapter\"]) h2{color:var(--sc)!important}" +
    "main[data-n] section.ws-card.rounded-3xl:has(.icon-btn[title=\"Previous chapter\"]) .eyebrow{color:var(--sc);border-color:var(--sc-line);background:var(--sc-soft)}" +
    "main[data-n] section.ws-card.rounded-3xl:has(.icon-btn[title=\"Previous chapter\"]) button[style*=\"var(--accent)\"]{background:var(--sc-mid)!important;color:#fff!important}" +
    "main[data-n] section.ws-card.rounded-3xl:has(.icon-btn[title=\"Previous chapter\"]) .lang-pill{border-color:var(--sc-line);color:var(--sc)}" +

    /* ---------- reader: every verse card, reading view, next / previous ---------- */
    "main[data-n] .ws-card[id^=\"v-\"]{border-left:5px solid var(--sc-mid);background-image:linear-gradient(90deg,var(--sc-soft) 0%,transparent 42%)}" +
    "main[data-n] .vnum{color:var(--sc);border-color:var(--sc-line);background:var(--sc-soft)}" +
    "main[data-n] .ws-card[id^=\"v-\"] .eyebrow{color:var(--sc)}" +
    "main[data-n] .ws-card.space-y-8{border-top:4px solid var(--sc-mid);background-image:linear-gradient(180deg,var(--sc-soft) 0%,transparent 28%)}" +
    "main[data-n] .vnum-inline{color:var(--sc);border-color:var(--sc-line)}" +
    "main[data-n] .ga-tl,main[data-n] .ga-tlw{color:var(--sc)}" +
    "main[data-n] button.ws-card-hover{border-left:5px solid var(--sc-mid)}" +
    "main[data-n] button.ws-card-hover .eyebrow{color:var(--sc)}" +

    /* ---------- Verse of the day on the home page ---------- */
    ".ga-votd[data-n]{border-color:var(--sc-line);background:linear-gradient(135deg,var(--sc-soft) 0%,var(--card) 52%,color-mix(in srgb,var(--sc-mid) 14%,var(--card)) 100%)}" +
    ".ga-votd[data-n] .ga-votd-ref{color:var(--sc);background:var(--sc-soft)}" +
    ".ga-votd[data-n] .ga-votd-ar{color:var(--sc)}" +

    /* ---------- reading progress bar + soft colour wash ---------- */
    "#ga-progress{position:fixed;top:0;left:0;height:4px;width:0;z-index:130;border-radius:0 4px 4px 0;opacity:0;pointer-events:none;transition:width .12s linear,opacity .2s}" +
    "#ga-wash{position:fixed;left:0;right:0;top:0;height:420px;z-index:0;pointer-events:none;opacity:0;transition:opacity .3s}" +
    "@media (prefers-reduced-motion:reduce){#ga-progress,#ga-wash{transition:none}}";

  var st = document.createElement("style");
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* ---------- reading progress + wash (follows the sura you are reading) ---------- */
  function ready(fn) { if (document.body) fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var bar = document.createElement("div"); bar.id = "ga-progress"; bar.setAttribute("aria-hidden", "true");
    var wash = document.createElement("div"); wash.id = "ga-wash"; wash.setAttribute("aria-hidden", "true");
    document.body.appendChild(wash); document.body.appendChild(bar);
    var raf = 0;

    function update() {
      raf = 0;
      var m = document.querySelector("main[data-n]");
      if (!m) { bar.style.opacity = 0; wash.style.opacity = 0; return; }
      var cs = getComputedStyle(m);
      var mid = cs.getPropertyValue("--sc-mid").trim(), sc = cs.getPropertyValue("--sc").trim(), w = cs.getPropertyValue("--sc-wash").trim();
      var r = m.getBoundingClientRect(), total = Math.max(1, r.height - window.innerHeight);
      var done = Math.min(1, Math.max(0, -r.top / total));
      bar.style.width = (done * 100).toFixed(2) + "%";
      bar.style.background = "linear-gradient(90deg," + mid + "," + sc + ")";
      bar.style.opacity = 1;
      wash.style.background = "radial-gradient(70% 100% at 50% 0%," + w + ",transparent 72%)";
      wash.style.opacity = 1;
    }
    function queue() { if (!raf) raf = requestAnimationFrame(update); }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    setInterval(queue, 700);               /* catches page changes and night/day switches */
    queue();
  });
})();
