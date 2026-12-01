/* Daily goal + gentle streak (18 Nov 2026).
   A verse counts as "read" after it stays on screen for ~1.5 s (Verse, Word and Reading views).
   Home shows a ring card: today's verses / goal, the streak of days the goal was reached, and a
   kind "Welcome back" after a gap (never a broken-streak message). Goal is chosen by the reader.
   Everything is saved on this device only. Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var KEY = "quranDailyGoal", DWELL = 1500, GOALS = [10, 20, 50];
  var S = { goal: 10, days: {}, today: "", seen: [], celebrated: "" };
  try { var x = JSON.parse(localStorage.getItem(KEY)); if (x) for (var k in S) if (k in x) S[k] = x[k]; } catch (e) {}
  function dkey(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function rollDay() { var t = dkey(); if (S.today !== t) { S.today = t; S.seen = []; save(); } }
  function count() { rollDay(); return S.days[S.today] || 0; }
  function streak() {
    var n = 0, d = new Date(); rollDay();
    if ((S.days[dkey(d)] || 0) < S.goal) d.setDate(d.getDate() - 1);      // today not finished yet: count from yesterday
    while ((S.days[dkey(d)] || 0) >= S.goal) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function lastActiveGap() {
    var d = new Date(); for (var i = 1; i < 400; i++) { d.setDate(d.getDate() - 1); if (S.days[dkey(d)]) return i; }
    return 0;
  }
  function markRead(ref) {
    rollDay(); if (S.seen.indexOf(ref) >= 0) return;
    S.seen.push(ref); S.days[S.today] = (S.days[S.today] || 0) + 1;
    var keys = Object.keys(S.days).sort(); while (keys.length > 400) delete S.days[keys.shift()];
    save(); render();
    try { document.dispatchEvent(new CustomEvent("quran:verse-read", { detail: ref })); } catch (e) {}
    if (S.days[S.today] >= S.goal && S.celebrated !== S.today) { S.celebrated = S.today; save(); toast(); }
  }

  /* ---------- watching verses on screen ---------- */
  function surahNo() {
    var eb = document.querySelectorAll("main .eyebrow");
    for (var i = 0; i < eb.length; i++) { var m = /chapter\s+(\d+)/i.exec(eb[i].textContent); if (m) return +m[1]; }
    return 0;
  }
  var timers = new WeakMap();
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var el = entries[i].target;
      if (entries[i].isIntersecting) {
        if (timers.has(el)) continue;
        timers.set(el, setTimeout(function (node) { return function () {
          timers.delete(node); if (document.visibilityState !== "visible") return;
          var ref = refOf(node); if (ref) markRead(ref);
        }; }(el), DWELL));
      } else if (timers.has(el)) { clearTimeout(timers.get(el)); timers.delete(el); }
    }
  }, { threshold: 0.6 }) : null;
  function refOf(node) {
    if (node.classList.contains("vnum-inline")) {
      var s = surahNo(), a = parseInt(node.getAttribute("data-n") || node.textContent, 10);
      return s && a > 0 ? s + ":" + a : null;
    }
    var m = /(\d{1,3}):(\d{1,3})/.exec((node.textContent || "").slice(0, 400));
    return m && +m[2] > 0 ? m[1] + ":" + m[2] : null;
  }
  var lastSurah = -1;
  function watch() {
    if (!io) return;
    var sn = surahNo();
    if (sn !== lastSurah) {            /* the app reuses verse cards between suras: watch them afresh */
      lastSurah = sn;
      var old = document.querySelectorAll("[data-dg]");
      for (var o = 0; o < old.length; o++) {
        io.unobserve(old[o]); if (timers.has(old[o])) { clearTimeout(timers.get(old[o])); timers.delete(old[o]); }
        old[o].removeAttribute("data-dg");
      }
    }
    var cards = document.querySelectorAll('main .ws-card:not([data-dg])');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i]; c.setAttribute("data-dg", "1");
      if (c.querySelector('.icon-btn[title="Share"]')) io.observe(c);
    }
    var nums = document.querySelectorAll("main .vnum-inline:not([data-dg])");
    for (var j = 0; j < nums.length; j++) { nums[j].setAttribute("data-dg", "1"); io.observe(nums[j]); }
  }

  /* ---------- home card ---------- */
  var css =
    "#dg-card{margin-top:1.25rem;display:flex;align-items:center;gap:16px;padding:16px 20px;border-radius:1rem;background:var(--bg-soft);" +
    "border:1px solid var(--line);box-shadow:var(--shadow);color:var(--ink);font-family:Inter,sans-serif}" +
    "#dg-card .dg-ring{flex:none;position:relative;width:64px;height:64px}" +
    "#dg-card .dg-ring svg{transform:rotate(-90deg)}" +
    "#dg-card .dg-ring b{position:absolute;inset:0;display:grid;place-items:center;font:700 15px Inter,sans-serif;color:var(--ink)}" +
    "#dg-card .dg-t{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:2px}" +
    "#dg-card .dg-m{font-weight:700;font-size:16px}" +
    "#dg-card .dg-s{font-size:13px;color:var(--muted);margin-top:2px}" +
    "#dg-card .dg-mid{flex:1;min-width:0}" +
    "#dg-card .dg-goal{flex:none;border:1px solid var(--line-strong);background:none;color:var(--accent);border-radius:999px;padding:7px 12px;font:700 12.5px Inter,sans-serif;cursor:pointer}" +
    "#dg-pick{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}" +
    "#dg-pick button{border:1px solid var(--line-strong);background:none;color:var(--ink);border-radius:999px;padding:5px 11px;font:600 12.5px Inter,sans-serif;cursor:pointer}" +
    "#dg-custom{display:flex;gap:6px;margin-top:8px;align-items:center}" +
    "#dg-custom input{width:130px;border:1px solid var(--line-strong);background:var(--bg-soft);color:var(--ink);border-radius:999px;padding:6px 12px;font:600 13px Inter,sans-serif;outline:none}" +
    "#dg-custom input:focus{border-color:var(--accent)}" +
    "#dg-custom button{border:0;background:var(--accent);color:var(--bg-soft);border-radius:999px;padding:6px 14px;font:700 12.5px Inter,sans-serif;cursor:pointer}" +
    "#dg-pick button.on{background:var(--accent);color:var(--bg-soft);border-color:var(--accent)}" +
    "#dg-toast{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:9600;background:var(--bg-soft);color:var(--ink);" +
    "border:1px solid color-mix(in srgb,var(--gold) 60%,transparent);border-radius:999px;padding:10px 18px;box-shadow:var(--shadow-lg);" +
    "font:600 14px Inter,sans-serif;animation:dgIn .3s ease both}" +
    "@keyframes dgIn{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function ring(n, g) {
    var r = 27, c = 2 * Math.PI * r, p = Math.min(1, n / g);
    return '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="6"/>' +
      '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + (p >= 1 ? "var(--gold)" : "var(--accent)") + '" stroke-width="6" stroke-linecap="round" ' +
      'stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p)).toFixed(1) + '" style="transition:stroke-dashoffset .6s ease"/></svg>';
  }
  var picking = false, customOpen = false;
  function render() {
    var card = document.getElementById("dg-card"); if (!card) return;
    var n = count(), g = S.goal, sk = streak(), gap = lastActiveGap(), msg, sub;
    if (n >= g) { msg = "Goal reached today — Alhamdulillah"; sub = n + " verses read today"; }
    else if (n > 0) { msg = n + " of " + g + " verses today"; sub = (g - n) + " more to reach today's goal"; }
    else if (gap > 1) { msg = "Welcome back"; sub = "Every verse is a new beginning. Start with " + g + " today."; }
    else { msg = "Today's reading"; sub = "Read " + g + " verses today, insha Allah"; }
    if (sk > 0 && n < g && gap <= 1) sub += " · " + sk + "-day streak";
    if (sk > 0 && n >= g) sub += " · " + sk + "-day streak ✦";
    var html = '<div class="dg-ring">' + ring(n, g) + "<b>" + Math.min(n, 999) + "</b></div>" +
      '<div class="dg-mid"><div class="dg-t">Daily goal</div><div class="dg-m">' + msg + '</div><div class="dg-s">' + sub + "</div>";
    if (picking) {
      html += '<div id="dg-pick">';
      for (var i = 0; i < GOALS.length; i++) html += '<button data-g="' + GOALS[i] + '"' + (GOALS[i] === g ? ' class="on"' : "") + ">" + GOALS[i] + " verses</button>";
      var isC = GOALS.indexOf(g) < 0;
      html += '<button data-a="custom"' + (isC || customOpen ? ' class="on"' : "") + ">" + (isC ? "Custom: " + g : "Custom") + "</button>";
      html += "</div>";
      if (customOpen) html += '<div id="dg-custom"><input type="number" min="1" max="6234" inputmode="numeric" placeholder="Verses per day" aria-label="Verses per day" value="' + (isC ? g : "") + '"><button data-a="setc">Set</button></div>';
    }
    html += '</div><button class="dg-goal" data-a="pick">' + (picking ? "Done" : "Goal: " + g) + "</button>";
    card.innerHTML = html;
  }
  document.addEventListener("quran:goal-set", function (e) { var n = Math.round(+e.detail); if (n >= 1 && n <= 6234) { S.goal = n; save(); try { render(); } catch (x) {} } });
  function setCustom() {
    var card = document.getElementById("dg-card"), ci = card && card.querySelector("#dg-custom input"); if (!ci) return;
    var v = Math.round(+ci.value);
    if (!(v >= 1 && v <= 6234)) { ci.style.borderColor = "#d33"; ci.focus(); return; }
    S.goal = v; save(); picking = false; customOpen = false; render();
  }
  function mountCard() {
    var votd = document.querySelector("main .ga-votd"), card = document.getElementById("dg-card");
    if (!votd) { if (card) card.remove(); return; }
    if (card && (card.nextElementSibling === votd || (card.parentNode && card.parentNode.classList && card.parentNode.classList.contains("mr-goal")))) return;
    if (!card) {
      card = document.createElement("section"); card.id = "dg-card"; card.setAttribute("aria-label", "Daily reading goal");
      card.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target && e.target.matches && e.target.matches("#dg-custom input")) { e.preventDefault(); setCustom(); } });
      card.addEventListener("click", function (e) {
        var t = e.target; if (!t || !t.getAttribute) return;
        if (t.getAttribute("data-a") === "pick") { picking = !picking; customOpen = false; render(); }
        if (t.getAttribute("data-a") === "custom") { customOpen = !customOpen; render(); var ci = card.querySelector("#dg-custom input"); if (ci) ci.focus(); return; }
        if (t.getAttribute("data-a") === "setc") { setCustom(); return; }
        var g = +t.getAttribute("data-g"); if (g) { S.goal = g; save(); picking = false; render(); }
      });
    }
    var mrs = document.querySelector("#mr-card .mr-goal"); if (mrs) mrs.appendChild(card); else votd.parentNode.insertBefore(card, votd); render();
  }
  function toast() {
    var t = document.createElement("div"); t.id = "dg-toast"; t.setAttribute("role", "status");
    t.textContent = "✦ Today's goal reached — Alhamdulillah";
    var old = document.getElementById("dg-toast"); if (old) old.remove();
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4000);
  }

  var pending = false;
  new MutationObserver(function () {
    if (pending) return; pending = true;
    requestAnimationFrame(function () { pending = false; watch(); mountCard(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { watch(); mountCard(); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") render(); });
  watch(); mountCard();
})();
