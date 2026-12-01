/* Khatm journey (18 Nov 2026): a map of all 114 suras (6 rows of 19) on the home page.
   Each tile fills as its verses are read (counted by daily-goal.js, which fires "quran:verse-read"),
   turns gold when the whole sura is read; tap a tile to open that sura. When every verse is read,
   a celebration shows 17:9 and offers a new reading. Saved on this device only.
   Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var KEY = "quranKhatm", TOTAL = 6234;
  var K = { v: {}, rounds: [], started: "" };
  try { var x = JSON.parse(localStorage.getItem(KEY)); if (x) for (var k in K) if (k in x) K[k] = x[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(K)); } catch (e) {} kPush(); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function info(s) { try { return (typeof surahs !== "undefined" && surahs[s - 1]) || null; } catch (e) { return null; } }
  function verses(s) { var i = info(s); return i ? i.verses : 0; }
  function readCount(s) { var b = K.v[s]; if (!b) return 0; var n = 0; for (var i = 0; i < b.length; i++) if (b.charCodeAt(i) === 49) n++; return n; }
  function totalRead() { var n = 0; for (var s in K.v) n += readCount(+s); return n; }

  document.addEventListener("quran:verse-read", function (e) {
    var m = /^(\d+):(\d+)$/.exec(e.detail || ""); if (!m) return;
    var s = +m[1], a = +m[2], n = verses(s); if (!n || a < 1 || a > n) return;
    var b = K.v[s] || ""; while (b.length < n) b += "0";
    if (b.charAt(a - 1) === "1") return;
    K.v[s] = b.slice(0, a - 1) + "1" + b.slice(a); if (!K.started) K.started = today();
    save(); render();
    if (totalRead() >= TOTAL) celebrate();
  });

  var css =
    "#kh-card{margin-top:1.25rem;padding:18px 20px;border-radius:1rem;background:var(--bg-soft);border:1px solid var(--line);box-shadow:var(--shadow);color:var(--ink);font-family:Inter,sans-serif}" +
    "#kh-card .kh-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:12px}" +
    "#kh-card .kh-t{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold)}" +
    "#kh-card .kh-m{font-weight:700;font-size:16px;margin-top:2px}" +
    "#kh-card .kh-p{font:700 22px Marcellus,Inter,serif;color:var(--accent)}" +
    "#kh-grid{display:grid;grid-template-columns:repeat(19,1fr);gap:4px}" +
    "#kh-grid button{aspect-ratio:1;border:none;border-radius:4px;padding:0;cursor:pointer;background:var(--line);position:relative;transition:transform .12s ease}" +
    "#kh-grid button:hover{transform:scale(1.25);z-index:1}" +
    "#kh-grid button.full{background:var(--gold)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--gold) 60%,transparent)}" +
    "#kh-card .kh-s{font-size:12.5px;color:var(--muted);margin-top:10px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}" +
    "#kh-cel{position:fixed;inset:0;z-index:9700;background:rgba(8,12,28,.78);display:flex;align-items:center;justify-content:center;padding:18px}" +
    "#kh-cel .box{max-width:460px;width:100%;background:linear-gradient(180deg,#0e1a3f,#14275c);color:#f3ead0;border:2px solid #d9b54a;border-radius:22px;padding:28px 24px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5)}" +
    "#kh-cel h3{font:700 24px Marcellus,serif;color:#e7c96a;margin:6px 0 10px}" +
    "#kh-cel .ar{font:30px/1.9 UthmanicHafs,'Scheherazade New',serif;direction:rtl;margin:10px 0}" +
    "#kh-cel p{font-size:15px;line-height:1.6;margin:0 0 6px}" +
    "#kh-cel button{margin-top:16px;border:none;border-radius:999px;padding:11px 18px;font:700 14px Inter,sans-serif;cursor:pointer;background:#d9b54a;color:#14275c}" +
    "#kh-cel button.ghost{background:none;color:#e6ebf7;margin-left:6px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function tileStyle(f) {
    if (f <= 0) return "";
    return "background:color-mix(in srgb,var(--accent) " + Math.round(18 + f * 70) + "%,var(--line))";
  }
  function render() {
    var card = document.getElementById("kh-card"); if (!card || typeof surahs === "undefined") return;
    var tr = totalRead(), pct = Math.floor(tr / TOTAL * 1000) / 10, full = 0, html = "";
    for (var s = 1; s <= 114; s++) {
      var n = verses(s), r = readCount(s), f = n ? r / n : 0, i = info(s);
      if (f >= 1) full++;
      var name = i ? String(i.en).replace(/\s*\(.*\)$/, "") : "Sura " + s;
      html += '<button data-s="' + s + '" class="' + (f >= 1 ? "full" : "") + '" style="' + tileStyle(f) + '" title="' + s + " · " + name + " — " +
        Math.round(f * 100) + '%" aria-label="Sura ' + s + ", " + name + ", " + Math.round(f * 100) + ' percent read"></button>';
    }
    var round = K.rounds.length + 1;
    card.innerHTML = '<div class="kh-top"><div><div class="kh-t">Khatm journey' + (round > 1 ? " · reading " + round : "") + '</div>' +
      '<div class="kh-m">' + (tr ? full + " of 114 suras complete" : "Every sura you read lights up here") + '</div></div>' +
      '<div class="kh-p">' + pct + '%</div></div><div id="kh-grid">' + html + '</div>' +
      '<div class="kh-s"><span>' + tr + " of " + TOTAL + " verses read</span><span>Tap a sura to open it</span></div>";
  }
  function mount() {
    var votd = document.querySelector("main .ga-votd"), card = document.getElementById("kh-card");
    if (!votd) { if (card) card.remove(); return; }
    if (card && (votd.nextElementSibling === card || (card.parentNode && card.parentNode.classList && card.parentNode.classList.contains("mr-kh")))) return;
    if (!card) {
      card = document.createElement("section"); card.id = "kh-card"; card.setAttribute("aria-label", "Khatm journey: suras read");
      card.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("button[data-s]"); if (!b) return;
        var row = document.querySelector('.chap-row[data-n="' + b.getAttribute("data-s") + '"]'); if (row) { row.click(); window.scrollTo(0, 0); }
      });
    }
    var mrs = document.querySelector("#mr-card .mr-kh"); if (mrs) mrs.appendChild(card); else votd.parentNode.insertBefore(card, votd.nextSibling); render();
  }

  function celebrate() {
    if (document.getElementById("kh-cel")) return;
    var w = document.createElement("div"); w.id = "kh-cel"; w.setAttribute("role", "dialog");
    w.innerHTML = '<div class="box"><div style="font-size:28px;color:#d9b54a">✦</div><h3>You have read the whole Quran</h3>' +
      '<p>Alhamdulillah — all 114 suras, ' + TOTAL + ' verses.</p><div class="ar" id="kh-ar"></div>' +
      '<p id="kh-en">(17:9)</p>' +
      '<button data-a="new">Begin a new reading</button><button class="ghost" data-a="close">Close</button></div>';
    document.body.appendChild(w);
    fetch("quran-data.json").then(function (r) { return r.json(); }).then(function (d) {
      for (var i = 0; i < d.length; i++) if (d[i].Surah === 17 && d[i].Ayah === 9) {
        var ar = document.getElementById("kh-ar"); if (ar) ar.textContent = d[i].Arabic;
        var el = document.getElementById("kh-en"); if (el) el.textContent = String(d[i].English).replace(/\*/g, "") + " (17:9)"; break;
      }
    }).catch(function () {});
    w.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (a === "new") { K.rounds.push({ started: K.started, finished: today() }); K.v = {}; K.started = ""; save(); render(); w.remove(); }
      else if (a === "close") w.remove();
    });
  }

  var pending = false;
  new MutationObserver(function () {
    if (pending) return; pending = true;
    requestAnimationFrame(function () { pending = false; mount(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", mount); mount();

  /* ---------- Google account sync (18 Nov 2026) ----------
     Signed-in readers: the map is kept in users/{uid}.khatm (Firestore, same place as notes).
     Opening the app merges the account copy with this device: every verse read on any device counts.
     A newer reading (more finished rounds) on another device replaces the older one here. */
  var kUser = null, kPushT = null, kStarted = false;
  function kFb() { return window.firebase && firebase.apps && firebase.apps.length && firebase.firestore ? firebase : null; }
  function kRef() { return firebase.firestore().collection("users").doc(kUser.uid); }
  function kOr(a, b) { var n = Math.max(a.length, b.length), o = ""; for (var i = 0; i < n; i++) o += (a.charAt(i) === "1" || b.charAt(i) === "1") ? "1" : "0"; return o; }
  function kMerge(R) {
    if (!R || typeof R !== "object") return false;
    var lr = (K.rounds || []).length, rr = (R.rounds || []).length;
    if (rr > lr) { K.v = R.v || {}; K.rounds = R.rounds || []; K.started = R.started || ""; return true; }
    if (rr < lr) return false;
    var ch = false, rv = R.v || {};
    for (var s in rv) { var cur = K.v[s] || "", o = kOr(cur, String(rv[s] || "")); if (o !== cur) { K.v[s] = o; ch = true; } }
    if (R.started && (!K.started || R.started < K.started)) { K.started = R.started; ch = true; }
    return ch;
  }
  function kSame(R) {
    if (!R || (R.rounds || []).length !== (K.rounds || []).length) return false;
    var rv = R.v || {}, a = Object.keys(K.v), b = Object.keys(rv);
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (K.v[a[i]] !== rv[a[i]]) return false;
    return true;
  }
  function kPush() {
    if (!kUser || !kFb()) return;
    clearTimeout(kPushT);
    kPushT = setTimeout(function () {
      try {
        kRef().set({ khatm: { v: K.v, rounds: K.rounds, started: K.started }, khatmTs: Date.now() }, { mergeFields: ["khatm", "khatmTs"] }).catch(function () {});
      } catch (e) {}
    }, 1500);
  }
  function kPull() {
    if (!kUser || !kFb()) return;
    kRef().get({ source: "server" }).then(function (snap) {
      var R = snap.exists && snap.data() ? snap.data().khatm : null;
      if (kMerge(R)) { try { localStorage.setItem(KEY, JSON.stringify(K)); } catch (e) {} render(); }
      if (!kSame(R)) kPush();
    }).catch(function () {});
  }
  (function kStart() {
    var f = kFb(); if (!f || !f.auth) { setTimeout(kStart, 1200); return; }
    if (kStarted) return; kStarted = true;
    f.auth().onAuthStateChanged(function (u) { kUser = u || null; if (kUser) kPull(); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && kUser) kPull(); });
  })();
})();
