/* Private reflection notes (18 Nov 2026).
   A pencil button on every verse opens a private note. Notes show under their verse and in a
   "My reflections" card on the home page. Saved on this device (localStorage "quranNotes");
   when the reader is signed in with Google they are also kept in their own Firestore record
   users/{uid}.notes (rules already allow only that user), merged by newest edit, so they follow
   the reader to every device and all three sites. Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var KEY = "quranNotes", MAX = 3000;
  var N = {}; try { N = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { N = {}; }
  var user = null, syncState = "local";
  function save() { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch (e) {} }
  function k(ref) { return String(ref).replace(":", "_"); }
  function refOfKey(key) { return key.replace("_", ":"); }
  function note(ref) { var v = N[k(ref)]; return v && !v.d && v.t ? v : null; }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function surahName(s) { try { if (typeof surahs !== "undefined" && surahs[s - 1]) return String(surahs[s - 1].en).replace(/\s*\(.*\)$/, ""); } catch (e) {} return "Sura " + s; }

  /* ---------------- cloud sync (Firebase compat, already loaded by the app) ---------------- */
  function fb() { return window.firebase && firebase.apps && firebase.apps.length && firebase.firestore ? firebase : null; }
  function ref() { return firebase.firestore().collection("users").doc(user.uid); }
  function push(keys) {
    if (!user || !keys.length) return;
    var obj = {}; keys.forEach(function (x) { obj[x] = N[x]; });
    ref().set({ notes: obj, notesTs: Date.now() }, { merge: true })
      .then(function () { syncState = "synced"; status(); })
      .catch(function () { syncState = "error"; status(); });
  }
  function pull() {
    if (!user) return;
    ref().get({ source: "server" }).then(function (snap) {
      var remote = (snap.exists && snap.data() && snap.data().notes) || {}, up = [], changed = false;
      Object.keys(remote).forEach(function (x) {
        var r = remote[x], l = N[x];
        if (r && (!l || (r.u || 0) > (l.u || 0))) { N[x] = r; changed = true; }
      });
      Object.keys(N).forEach(function (x) { var r = remote[x]; if (!r || (N[x].u || 0) > (r.u || 0)) up.push(x); });
      if (changed) { save(); refresh(true); }
      syncState = "synced"; status(); push(up);
    }).catch(function () { syncState = "error"; status(); });
  }
  (function start() {
    var f = fb(); if (!f) { setTimeout(start, 1200); return; }
    f.auth().onAuthStateChanged(function (u) { user = u || null; syncState = user ? "syncing" : "local"; status(); if (user) pull(); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && user) pull(); });
  })();

  /* ---------------- styles ---------------- */
  var css =
    ".vq-card .vq-tools>.icon-btn.nt-on{opacity:1;pointer-events:auto}" +
    ".nt-btn.nt-on{color:var(--gold)!important}" +
    ".nt-show{margin-top:14px;padding:10px 14px;border-radius:12px;border-left:3px solid var(--gold);background:color-mix(in srgb,var(--gold) 9%,transparent);" +
    "font:500 14px/1.6 Inter,sans-serif;color:var(--ink);cursor:pointer;white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}" +
    ".nt-show b{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:2px}" +
    "#nt-wrap{position:fixed;inset:0;z-index:9500;background:rgba(8,12,28,.6);display:flex;align-items:flex-end;justify-content:center;padding:12px}" +
    "@media (min-width:700px){#nt-wrap{align-items:center}}" +
    "#nt-box{width:min(560px,100%);background:var(--bg-soft);color:var(--ink);border-radius:20px;box-shadow:var(--shadow-lg);padding:18px;font-family:Inter,sans-serif;animation:ntUp .2s ease both}" +
    "@keyframes ntUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
    "#nt-box .h{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}" +
    "#nt-box .v{font-size:13.5px;color:var(--muted);margin:6px 0 10px;max-height:4.8em;overflow:hidden}" +
    "#nt-box textarea{width:100%;min-height:150px;resize:vertical;border:1px solid var(--line-strong);border-radius:12px;padding:12px;background:var(--bg);color:var(--ink);font:15px/1.6 Inter,'Noto Sans Tamil','Noto Sans Devanagari',sans-serif;outline:none}" +
    "#nt-box textarea:focus{border-color:var(--accent)}" +
    "#nt-box .s{font-size:12px;color:var(--muted);margin-top:8px}" +
    "#nt-box .row{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}" +
    "#nt-box button{border:none;border-radius:999px;padding:9px 16px;font:700 14px Inter,sans-serif;cursor:pointer}" +
    "#nt-box .save{background:var(--accent);color:var(--bg-soft)}" +
    "#nt-box .del{background:none;color:#c0392b;margin-right:auto}" +
    "#nt-box .cancel{background:none;color:var(--muted)}" +
    "#nt-box .x{background:none;padding:0 4px;font-size:22px;color:var(--muted)}" +
    "#nt-card{margin-top:1.25rem;padding:16px 20px;border-radius:1rem;background:var(--bg-soft);border:1px solid var(--line);box-shadow:var(--shadow);color:var(--ink);font-family:Inter,sans-serif}" +
    "#nt-card .t{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold)}" +
    "#nt-card .m{font-weight:700;font-size:16px;margin:2px 0 10px}" +
    "#nt-card button.it{display:block;width:100%;text-align:left;background:none;border:none;border-top:1px solid var(--line);padding:10px 0;cursor:pointer;color:var(--ink);font:500 14px/1.5 Inter,sans-serif}" +
    "#nt-card button.it span{display:block;font-size:12px;font-weight:700;color:var(--accent)}" +
    "#nt-card button.it em{font-style:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    "#nt-card .more{background:none;border:none;color:var(--accent);font:700 13px Inter,sans-serif;cursor:pointer;padding:8px 0 0}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var PEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

  /* ---------------- verse cards ---------------- */
  function cardRef(card) {
    var m = /(\d{1,3}):(\d{1,3})/.exec((card.textContent || "").slice(0, 400));
    return m && +m[2] > 0 ? m[1] + ":" + m[2] : null;
  }
  function refresh(force) {
    var shares = document.querySelectorAll('main .icon-btn[title="Share"]');
    for (var i = 0; i < shares.length; i++) {
      var bar = shares[i].parentElement, card = bar && bar.closest(".ws-card"); if (!card) continue;
      var r = cardRef(card); if (!r) continue;
      var btn = bar.querySelector(".nt-btn");
      if (!btn) {
        btn = document.createElement("button"); btn.type = "button"; btn.className = "icon-btn nt-btn";
        btn.title = "Reflection note"; btn.setAttribute("aria-label", "Write a private reflection on this verse"); btn.innerHTML = PEN;
        bar.appendChild(btn);
      }
      var n = note(r), has = !!n;
      if (btn.classList.contains("nt-on") !== has) btn.classList.toggle("nt-on", has);
      var show = card.querySelector(":scope > .nt-show");
      var want = has ? r + "|" + n.u : "";
      if (!has) { if (show) show.remove(); }
      else if (!show || show.getAttribute("data-k") !== want || force) {
        if (!show) { show = document.createElement("div"); show.className = "nt-show"; card.appendChild(show); }
        show.setAttribute("data-k", want); show.setAttribute("data-r", r); show.setAttribute("dir", "auto");
        show.innerHTML = "<b>✎ My reflection</b>" + esc(n.t);
      }
    }
    homeCard();
  }

  /* ---------------- editor ---------------- */
  function status() {
    var s = document.querySelector("#nt-box .s"); if (!s) return;
    s.textContent = syncState === "synced" ? "Private · saved on this device and in your Google account" :
      syncState === "syncing" ? "Private · syncing with your Google account…" :
      syncState === "error" ? "Private · saved on this device (account sync will retry later)" :
      "Private · saved on this device. Sign in with Google to keep notes on all your devices.";
  }
  function closeEd() { var w = document.getElementById("nt-wrap"); if (w) w.remove(); }
  function openEd(r, card) {
    closeEd();
    var p = r.split(":"), n = note(r), verse = "";
    if (card) { var tr = card.querySelector("p, .font-en, [lang='en']"); verse = tr ? tr.textContent : ""; }
    var w = document.createElement("div"); w.id = "nt-wrap";
    w.innerHTML = '<div id="nt-box" role="dialog" aria-label="Reflection on verse ' + r + '">' +
      '<div class="h"><span>✎ My reflection · ' + esc(surahName(+p[0])) + " " + r + '</span><button class="x" data-a="cancel" aria-label="Close">×</button></div>' +
      '<div class="v">' + esc(verse) + "</div>" +
      '<textarea dir="auto" maxlength="' + MAX + '" placeholder="What does this verse say to you today?"></textarea>' +
      '<div class="s"></div><div class="row">' + (n ? '<button class="del" data-a="del">Delete</button>' : "") +
      '<button class="cancel" data-a="cancel">Cancel</button><button class="save" data-a="save">Save</button></div></div>';
    document.body.appendChild(w);
    var ta = w.querySelector("textarea"); ta.value = n ? n.t : ""; status();
    setTimeout(function () { ta.focus(); }, 50);
    w.addEventListener("click", function (e) {
      if (e.target === w) { closeEd(); return; }
      var a = e.target.getAttribute && e.target.getAttribute("data-a"); if (!a) return;
      var key = k(r);
      if (a === "save") {
        var t = ta.value.replace(/\s+$/, "");
        N[key] = t ? { t: t.slice(0, MAX), u: Date.now() } : { d: true, u: Date.now() };
        save(); refresh(true); push([key]); closeEd();
      } else if (a === "del") {
        if (!window.confirm("Delete this reflection?")) return;
        N[key] = { d: true, u: Date.now() }; save(); refresh(true); push([key]); closeEd();
      } else closeEd();
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest(".nt-btn"), sh = t.closest(".nt-show");
    if (!b && !sh) return;
    e.preventDefault(); e.stopPropagation();
    var card = (b || sh).closest(".ws-card"), r = sh ? sh.getAttribute("data-r") : cardRef(card);
    if (r) openEd(r, card);
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeEd(); });

  /* ---------------- home: My reflections ---------------- */
  var showAll = false;
  function list() {
    return Object.keys(N).filter(function (x) { return N[x] && !N[x].d && N[x].t; })
      .sort(function (a, b) { return (N[b].u || 0) - (N[a].u || 0); });
  }
  function homeCard() {
    var votd = document.querySelector("main .ga-votd"), card = document.getElementById("nt-card"), keys = list();
    if (!votd || !keys.length) { if (card) card.remove(); return; }
    var anchor = document.getElementById("kh-card") || votd;
    if (!card) {
      card = document.createElement("section"); card.id = "nt-card"; card.setAttribute("aria-label", "My reflections");
      card.addEventListener("click", function (e) {
        var it = e.target.closest && e.target.closest("button[data-r]");
        if (it) { go(it.getAttribute("data-r")); return; }
        if (e.target.classList && e.target.classList.contains("more")) { showAll = !showAll; homeCard(); }
      });
    }
    if (anchor.nextElementSibling !== card) anchor.parentNode.insertBefore(card, anchor.nextSibling);
    var shown = showAll ? keys : keys.slice(0, 3), h = '<div class="t">My reflections</div><div class="m">' + keys.length + " private note" + (keys.length > 1 ? "s" : "") + "</div>";
    shown.forEach(function (x) {
      var r = refOfKey(x), s = +r.split(":")[0];
      h += '<button class="it" data-r="' + r + '"><span>' + esc(surahName(s)) + " · " + r + '</span><em dir="auto">' + esc(N[x].t) + "</em></button>";
    });
    if (keys.length > 3) h += '<button class="more">' + (showAll ? "Show fewer" : "Show all " + keys.length) + "</button>";
    var sig = h; if (card.getAttribute("data-sig") !== String(sig.length) + keys[0] + N[keys[0]].u + showAll) { card.innerHTML = h; card.setAttribute("data-sig", String(sig.length) + keys[0] + N[keys[0]].u + showAll); }
  }
  function go(r) {
    var s = r.split(":")[0], row = document.querySelector('.chap-row[data-n="' + s + '"]');
    if (!row) return; row.click();
    var tries = 0;
    (function find() {
      var cards = document.querySelectorAll("main .ws-card");
      for (var i = 0; i < cards.length; i++) if (cardRef(cards[i]) === r) { cards[i].scrollIntoView({ block: "center" }); return; }
      if (++tries < 20) setTimeout(find, 150);
    })();
  }

  var timer = null;
  new MutationObserver(function () { if (timer) return; timer = setTimeout(function () { timer = null; refresh(false); }, 200); })
    .observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { refresh(false); }); refresh(false);
})();
