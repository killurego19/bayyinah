/* Reading place sync + Bookmarks tile (18 Nov 2026).
   1) "Continue reading" (localStorage quranLastPos) follows the reader's Google account:
      saved to Firestore users/{uid}.lastPos = {s, a, ts}; the most recent place wins on every device.
      app.js listens for the "quran:lastpos" event to refresh its Continue reading card.
   2) A "Bookmarks" tile beside the Continue reading card opens the bookmarks list.
   Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var KEY = "quranLastPos", TS = "quranLastPosTs";
  var ls = window.localStorage, orig = Storage.prototype.setItem, applying = false, user = null, pushT = null;

  /* ---------- 1. reading place sync ---------- */
  function readLocal() { try { var p = JSON.parse(ls.getItem(KEY)); return p && p.s ? { s: +p.s, a: +p.a || 1, ts: +ls.getItem(TS) || 0 } : null; } catch (e) { return null; } }
  Storage.prototype.setItem = function (k, v) {
    orig.apply(this, arguments);
    if (this === ls && k === KEY && !applying) { orig.call(ls, TS, String(Date.now())); push(); }
  };
  function fb() { return window.firebase && firebase.apps && firebase.apps.length && firebase.firestore && firebase.auth ? firebase : null; }
  function ref() { return firebase.firestore().collection("users").doc(user.uid); }
  function push() {
    if (!user || !fb()) return;
    clearTimeout(pushT);
    pushT = setTimeout(function () {
      var p = readLocal(); if (!p) return;
      ref().set({ lastPos: { s: p.s, a: p.a, ts: p.ts || Date.now() } }, { merge: true }).catch(function () {});
    }, 2500);
  }
  function apply(r) {
    applying = true;
    try { orig.call(ls, KEY, JSON.stringify({ s: r.s, a: r.a })); orig.call(ls, TS, String(r.ts)); } catch (e) {}
    applying = false;
    try { window.dispatchEvent(new CustomEvent("quran:lastpos", { detail: { s: r.s, a: r.a } })); } catch (e) {}
  }
  function pull() {
    if (!user || !fb()) return;
    ref().get({ source: "server" }).then(function (snap) {
      var r = snap.exists && snap.data() ? snap.data().lastPos : null, l = readLocal();
      if (r && r.s && (!l || (+r.ts || 0) > (l.ts || 0))) { if (!l || l.s !== +r.s || l.a !== +r.a) apply({ s: +r.s, a: +r.a || 1, ts: +r.ts || Date.now() }); else { applying = true; orig.call(ls, TS, String(r.ts)); applying = false; } }
      else if (l && (!r || (l.ts || 0) > (+r.ts || 0))) push();
    }).catch(function () {});
  }
  (function start() {
    var f = fb(); if (!f) { setTimeout(start, 1200); return; }
    f.auth().onAuthStateChanged(function (u) { user = u || null; if (user) pull(); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && user) pull(); });
  })();

  /* ---------- 2. Bookmarks tile beside Continue reading ---------- */
  var css =
    "main :has(>#bm-tile){display:flex;gap:10px;align-items:stretch}" +
    "main :has(>#bm-tile)>.ws-card{flex:1;min-width:0;width:auto!important}" +
    "#bm-tile{flex:none;width:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:10px 6px;" +
    "border-radius:1rem;border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);background:var(--card,var(--bg-soft));color:var(--ink);" +
    "box-shadow:var(--shadow);cursor:pointer;font:600 12.5px Inter,sans-serif;transition:transform .15s ease}" +
    "#bm-tile:hover{transform:translateY(-2px)}" +
    "#bm-tile .bm-ic{position:relative;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;" +
    "background:color-mix(in srgb,var(--gold) 14%,transparent);color:var(--gold)}" +
    "#bm-tile .bm-n{position:absolute;top:-4px;right:-8px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:var(--accent);" +
    "color:var(--bg-soft);font:700 11px/20px Inter,sans-serif;text-align:center}" +
    "#bm-tile .bm-n:empty{display:none}" +
    "@media (max-width:420px){#bm-tile{width:82px;font-size:11.5px}}";
  var st = document.createElement("style"); st.id = "bm-tile-css"; st.textContent = css; document.head.appendChild(st);

  function count() { try { var b = JSON.parse(ls.getItem("quranBookmarks") || "[]"); return Array.isArray(b) ? b.length : Object.keys(b || {}).length; } catch (e) { return 0; } }
  function openBookmarks() {
    var bs = document.querySelectorAll("aside button, aside a");
    for (var i = 0; i < bs.length; i++) if (/^bookmarks/i.test(bs[i].textContent.trim())) { bs[i].click(); return; }
  }
  function contCard() {
    var els = document.querySelectorAll("main .ws-card");
    for (var i = 0; i < els.length; i++) if (/^\s*continue reading/i.test(els[i].textContent)) return els[i];
    return null;
  }
  function mount() {
    var card = contCard(), tile = document.getElementById("bm-tile");
    if (!card || !card.parentElement) { if (tile) tile.remove(); return; }
    if (!tile) {
      tile = document.createElement("button"); tile.type = "button"; tile.id = "bm-tile"; tile.setAttribute("aria-label", "Open bookmarks");
      tile.innerHTML = '<span class="bm-ic"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg><b class="bm-n"></b></span><span>Bookmarks</span>';
      tile.addEventListener("click", openBookmarks);
    }
    if (tile.parentElement !== card.parentElement || card.nextElementSibling !== tile) card.parentElement.insertBefore(tile, card.nextSibling);
    var n = count(), b = tile.querySelector(".bm-n"), txt = n ? String(n) : "";
    if (b.textContent !== txt) b.textContent = txt;
  }
  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(mount, 150); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("storage", mount);
  mount();
})();
