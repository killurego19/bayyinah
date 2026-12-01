/* UX polish (24 Nov 2026)
   1. Status bar colour follows the current theme (meta theme-color = page background).
   2. Phones: the Verse | Word | Reading switch moves from its own header row into
      the side menu (proxy buttons that press the app's real, hidden buttons).
   3. Phones: the header slides away while scrolling down, returns on scroll up.
   4. Phones: a little less side space around verse cards (CSS). */
(function () {
  'use strict';
  var PHONE = '(max-width: 767px)';
  var css =
    '@media ' + PHONE + '{' +
    'header.sticky > div.md\\:hidden{display:none !important}' +
    'header.sticky{transition:transform .28s ease,box-shadow .2s !important;will-change:transform}' +
    'body.ux-hdr-hide header.sticky{transform:translateY(-100%)}' +
    'main{padding-left:10px !important;padding-right:10px !important}' +
    'main .ws-card.rounded-2xl.px-5{padding-left:16px !important;padding-right:16px !important}' +
    '}' +
    '.ux-mode{display:none;margin:2px 12px 10px;padding:4px;border-radius:14px;gap:4px;' +
    'background:color-mix(in srgb,var(--ink) 6%,transparent);border:1px solid var(--line)}' +
    '@media ' + PHONE + '{.ux-mode{display:flex}}' +
    '.ux-mode button{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:6px;height:36px;border:0;border-radius:10px;' +
    'background:transparent;color:var(--muted);font:600 13px/1 Inter,-apple-system,sans-serif;cursor:pointer;transition:background .2s,color .2s}' +
    '.ux-mode button svg{width:15px;height:15px;flex:none}' +
    '.ux-mode button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.18);' +
    'outline:1px solid color-mix(in srgb,var(--gold) 45%,transparent)}' +
    '.ux-mode-label{display:none;margin:12px 16px 6px;font:700 10.5px/1 Inter,-apple-system,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}' +
    '@media ' + PHONE + '{.ux-mode-label{display:block}}' +
    /* calm chapter colours on the reading page (day and night) */
    'html body main[data-n]{--sc:hsl(var(--sh) 32% 30%);--sc-mid:hsl(var(--sh) 30% 44%);--sc-soft:hsl(var(--sh) 30% 96%);' +
    '--sc-line:hsl(var(--sh) 22% 80%);--sc-wash:hsl(var(--sh) 35% 55% / .07)}' +
    'html.dark body main[data-n]{--sc:hsl(var(--sh) 34% 74%);--sc-mid:hsl(var(--sh) 30% 54%);--sc-soft:hsl(var(--sh) 22% 15%);' +
    '--sc-line:hsl(var(--sh) 18% 30%);--sc-wash:hsl(var(--sh) 30% 50% / .07)}' +
    'html body main[data-n] .ws-card[id^="v-"]{border-left-width:3px !important}' +
    /* full-screen switch in the side menu */
    '.ux-fs{display:flex;align-items:center;gap:10px;width:calc(100% - 24px);margin:0 12px 8px;padding:9px 12px;border-radius:12px;' +
    'border:1px solid var(--line);background:transparent;color:var(--ink);font:600 13px/1.2 Inter,-apple-system,sans-serif;cursor:pointer;text-align:left}' +
    '.ux-fs svg{width:16px;height:16px;flex:none;color:var(--gold)}' +
    '.ux-fs .ux-fs-t{flex:1}' +
    '.ux-fs .ux-sw{flex:none;width:34px;height:20px;border-radius:20px;background:color-mix(in srgb,var(--ink) 18%,transparent);position:relative;transition:background .2s}' +
    '.ux-fs .ux-sw::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--card);box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .2s}' +
    '.ux-fs.on .ux-sw{background:var(--gold)}.ux-fs.on .ux-sw::after{transform:translateX(14px)}';
  var st = document.createElement('style');
  st.id = 'ux-polish-css';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* ---------- 1. status bar colour ---------- */
  var lastTc = '';
  function bgColour() {
    var root = getComputedStyle(document.documentElement);
    var v = (root.getPropertyValue('--bg') || '').trim();
    if (!v) v = getComputedStyle(document.body).backgroundColor;
    return v;
  }
  function syncThemeColour() {
    var c = bgColour();
    if (!c || c === lastTc) return;
    lastTc = c;
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    if (!metas.length) {
      var m = document.createElement('meta');
      m.name = 'theme-color';
      document.head.appendChild(m);
      metas = [m];
    }
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', c);
  }

  /* ---------- 2. view switch in the side menu ---------- */
  function realSeg() {
    var rows = document.querySelectorAll('header.sticky > div.md\\:hidden .seg');
    if (rows.length) return rows[0];
    return document.querySelector('header .seg');
  }
  function buildMode() {
    var sb = document.querySelector('aside.sidebar');
    var seg = realSeg();
    if (!sb || !seg) return;
    var box = sb.querySelector(':scope > .ux-mode');
    var btns = seg.querySelectorAll('button');
    if (!btns.length) return;
    if (!box) {
      var label = document.createElement('div');
      label.className = 'ux-mode-label';
      label.textContent = 'View';
      box = document.createElement('div');
      box.className = 'ux-mode';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'View');
      var anchor = sb.children[1] || null;
      sb.insertBefore(label, anchor);
      sb.insertBefore(box, anchor);
    }
    if (box.children.length !== btns.length) {
      box.textContent = '';
      Array.prototype.forEach.call(btns, function (rb, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = rb.innerHTML;
        b.addEventListener('click', function () {
          var cur = realSeg();
          var r = cur && cur.querySelectorAll('button')[i];
          if (r) r.click();
          if (window.innerWidth < 1024) {
            var close = document.querySelector('aside.sidebar button[title*="lose" i], aside.sidebar button[aria-label*="lose" i]');
            if (close) setTimeout(function () { close.click(); }, 120);
          }
        });
        box.appendChild(b);
      });
    }
    var kids = box.children;
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].classList.contains('on');
      kids[i].classList.toggle('on', on);
      kids[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }


  /* ---------- 2b. full-screen reading (hides status bar and bottom bar) ---------- */
  var FS_KEY = 'quranFullscreen';
  var fsCanUse = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  var fsUserLeft = false; /* left full screen with Back: do not force it again this session */
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function fsPref() { try { return localStorage.getItem(FS_KEY) === '1'; } catch (e) { return false; } }
  function fsSetPref(v) { try { localStorage.setItem(FS_KEY, v ? '1' : '0'); } catch (e) {} }
  function fsEnter() {
    var el = document.documentElement;
    try {
      var p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  function fsExit() {
    try {
      var p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  var fsIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
  function buildFs() {
    if (!fsCanUse) return;
    var sb = document.querySelector('aside.sidebar');
    var box = sb && sb.querySelector(':scope > .ux-mode');
    if (!sb) return;
    var b = sb.querySelector(':scope > .ux-fs');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'ux-fs';
      b.innerHTML = fsIcon + '<span class="ux-fs-t">Full screen reading</span><span class="ux-sw" aria-hidden="true"></span>';
      b.addEventListener('click', function () {
        var want = !fsPref();
        fsSetPref(want);
        if (want) { fsUserLeft = false; fsEnter(); } else if (fsOn()) fsExit();
        paintFs();
      });
      var after = box ? box.nextSibling : (sb.children[1] || null);
      sb.insertBefore(b, after);
    }
    paintFs();
  }
  function paintFs() {
    var b = document.querySelector('aside.sidebar > .ux-fs');
    if (!b) return;
    var on = fsPref();
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  document.addEventListener('fullscreenchange', function () {
    if (!fsOn() && fsPref()) fsUserLeft = true;
  });
  /* the browser allows full screen only after a tap: re-enter on the first tap */
  function fsOnTap() {
    if (fsPref() && !fsOn() && !fsUserLeft) fsEnter();
  }
  /* (v3) full-screen switch removed at the owner's request: clear any saved choice */
  function fsCleanup() {
    try { localStorage.removeItem(FS_KEY); } catch (e) {}
    var b = document.querySelector('aside.sidebar > .ux-fs');
    if (b) b.remove();
  }
  if (fsOn()) fsExit();

  /* ---------- 3. hide header while scrolling down (phones) ---------- */
  var mq = window.matchMedia ? window.matchMedia(PHONE) : { matches: false };
  var lastY = window.scrollY || 0, hidden = false;
  function setHidden(h) {
    if (h === hidden) return;
    hidden = h;
    document.body.classList.toggle('ux-hdr-hide', h);
  }
  function onScroll() {
    var y = window.scrollY || 0;
    if (!mq.matches) { setHidden(false); lastY = y; return; }
    var sbOpen = document.querySelector('aside.sidebar.open');
    var menuOpen = document.querySelector('header [aria-expanded="true"]');
    if (y < 80 || sbOpen || menuOpen) { setHidden(false); lastY = y; return; }
    var dy = y - lastY;
    if (Math.abs(dy) < 6) return;
    setHidden(dy > 0);
    lastY = y;
  }

  var queued = false;
  function tick() {
    queued = false;
    syncThemeColour();
    buildMode();
    fsCleanup();
  }
  function queue() {
    if (queued) return;
    queued = true;
    setTimeout(tick, 60);
  }
  function start() {
    tick();
    new MutationObserver(queue).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme', 'data-palette'] });
    new MutationObserver(queue).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'], childList: true, subtree: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { onScroll(); queue(); });
    /* the side menu may be (re)drawn later */
    setTimeout(queue, 800);
    setTimeout(queue, 2500);
  }
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
