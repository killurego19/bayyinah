/* app-tweaks.js — 27-11-2026
   1) Settings header no longer hides the first label (ACCOUNT)
   2) Font size sliders: Arabic + Translation (replace S/M/L/XL/XXL)
   3) Header Day/Night icon hidden (still inside Settings)
   4) Phone Back button: closes panels / menu, then chapter -> home, then exit
*/
(function () {
  'use strict';
  var D = document, LS = window.localStorage;
  function lsg(k) { try { return LS.getItem(k); } catch (e) { return null; } }
  function lss(k, v) { try { LS.setItem(k, v); } catch (e) {} }

  /* ---------- CSS ---------- */
  var css = [
    /* 1. sticky panel headers: Chrome counts the panel padding, so pull them up */
    '.sticky.top-0.-mt-6{top:-24px!important}',
    /* 3. header Day/Night icon */
    'header button[title="Day / Night"]{display:none!important}',
    /* 2. font sliders */
    'html.qa-fs [id^="v-"] .font-arabic,html.qa-fs .mus-text{font-size:var(--qa-ar)!important}',
    'html.qa-fs [id^="v-"] p.verse-en,html.qa-fs [id^="v-"] p.font-tamil,html.qa-fs [id^="v-"] p.font-hindi,html.qa-fs [id^="v-"] .ga-tl,html.qa-fs [id^="v-"] [class*="translit"]{font-size:var(--qa-tr)!important}',
    '.qa-fs-box{margin:0 0 20px}',
    '.qa-fs-row{display:flex;justify-content:space-between;align-items:center;font-size:14px;margin:6px 0 2px;color:var(--ink)}',
    '.qa-fs-row b{font-weight:600;color:var(--accent);min-width:2.5em;text-align:right}',
    '.qa-fs-box input[type=range]{width:100%;accent-color:var(--accent,#9a7416);height:28px;margin:0 0 6px}',
    '.qa-fs-prev{display:flex;gap:8px;margin-top:2px}',
    '.qa-fs-prev button{flex:1;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:10px;padding:6px 0;font-size:13px;cursor:pointer}'
  ].join('\n');
  var st = D.createElement('style'); st.id = 'qa-tweaks-css'; st.textContent = css; D.head.appendChild(st);

  /* ---------- 2. Font sizes ---------- */
  var MAP_AR = { small: 26, medium: 32, large: 40, xl: 48, xxl: 58 };
  var MAP_TR = { small: 14, medium: 16, large: 18, xl: 20, xxl: 23 };
  var host = location.hostname;
  var L = /kadavulmattum/.test(host)
    ? { ar: 'அரபு எழுத்து அளவு', tr: 'மொழிபெயர்ப்பு எழுத்து அளவு', reset: 'இயல்புநிலை' }
    : /ekkhuda/.test(host)
      ? { ar: 'अरबी फ़ॉन्ट आकार', tr: 'अनुवाद फ़ॉन्ट आकार', reset: 'डिफ़ॉल्ट' }
      : { ar: 'Arabic Font Size', tr: 'Translation Font Size', reset: 'Default' };

  function baseKey() { return lsg('quranFontSize') || 'large'; }
  function curAr() { var v = +lsg('quranArFs'); return v || MAP_AR[baseKey()] || 40; }
  function curTr() { var v = +lsg('quranTrFs'); return v || MAP_TR[baseKey()] || 18; }
  function applyFs() {
    var on = !!(lsg('quranArFs') || lsg('quranTrFs'));
    var h = D.documentElement;
    h.classList.toggle('qa-fs', on);
    h.style.setProperty('--qa-ar', curAr() + 'px');
    h.style.setProperty('--qa-tr', curTr() + 'px');
  }
  applyFs();

  function slider(label, key, min, max, get) {
    var box = D.createElement('div');
    var row = D.createElement('div'); row.className = 'qa-fs-row';
    var t = D.createElement('span'); t.textContent = label;
    var b = D.createElement('b'); b.textContent = get();
    row.appendChild(t); row.appendChild(b);
    var r = D.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = 1; r.value = get();
    r.setAttribute('aria-label', label);
    r.addEventListener('input', function () { lss(key, r.value); b.textContent = r.value; applyFs(); });
    box.appendChild(row); box.appendChild(r);
    box._sync = function () { r.value = get(); b.textContent = get(); };
    return box;
  }

  function addSliders() {
    var segs = D.querySelectorAll('.seg');
    for (var i = 0; i < segs.length; i++) {
      var seg = segs[i];
      if (seg.getAttribute('data-qa') === '1') continue;
      var txt = seg.textContent.replace(/\s+/g, '');
      if (txt !== 'SMLXLXXL') continue;
      seg.setAttribute('data-qa', '1');
      seg.style.display = 'none';
      var box = D.createElement('div'); box.className = 'qa-fs-box';
      var a = slider(L.ar, 'quranArFs', 20, 72, curAr);
      var tr = slider(L.tr, 'quranTrFs', 12, 34, curTr);
      box.appendChild(a); box.appendChild(tr);
      var p = D.createElement('div'); p.className = 'qa-fs-prev';
      var rs = D.createElement('button'); rs.type = 'button'; rs.textContent = L.reset;
      rs.addEventListener('click', function () {
        try { LS.removeItem('quranArFs'); LS.removeItem('quranTrFs'); } catch (e) {}
        applyFs(); a._sync(); tr._sync();
      });
      p.appendChild(rs); box.appendChild(p);
      seg.parentNode.insertBefore(box, seg.nextSibling);
    }
  }

  /* ---------- 4. Back button ---------- */
  var pushed = 0, ignore = 0, timer = 0;
  var phone = function () { return window.innerWidth < 1024; };

  function modals() {
    var out = [], els = D.querySelectorAll('.fixed.inset-0, .xs-back.on');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (!e.offsetWidth && !e.offsetHeight) continue;
      if (/z-\[55\]/.test(e.className)) continue;          /* side menu backdrop */
      if (!e.children.length) continue;
      out.push(e);
    }
    return out;
  }
  function sideOpen() {
    var a = D.querySelector('aside.sidebar');
    return !!(a && phone() && a.classList.contains('open'));
  }
  function homeBtn() {
    var bs = D.querySelectorAll('aside.sidebar button');
    for (var i = 0; i < bs.length; i++) {
      var c = bs[i].className || '';
      if (c.indexOf('font-display') > -1 && c.indexOf('bg-transparent') > -1) return bs[i];
    }
    return null;
  }
  function isHome() {
    var m = D.querySelector('main');
    if (!m) return true;
    if (m.querySelector('[id^="v-"]') || m.querySelector('.mus-text')) return false;
    return !!m.querySelector('section.ws-card.pt-12, section.ga-votd') || !homeBtn();
  }
  function depth() { return modals().length + (sideOpen() ? 1 : 0) + (isHome() ? 0 : 1); }

  function closeModal(el) {
    var xx = el.querySelector('.xs-x, .qpr-x');
    if (xx) { xx.click(); return; }
    var bs = el.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], lab = (b.getAttribute('aria-label') || b.title || '') + ' ' + b.textContent.trim();
      if (/close|மூடு|बंद/i.test(lab) || /^[×✕✖]$/.test(b.textContent.trim())) { b.click(); return; }
    }
    /* first small icon button in the panel header */
    var hb = el.querySelector('.sticky button, .icon-btn');
    if (hb) { hb.click(); return; }
    /* click on the dark backdrop */
    var ev = new MouseEvent('click', { bubbles: true });
    el.dispatchEvent(ev);
    var kd = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    D.dispatchEvent(kd);
  }
  function goBackOne() {
    var ms = modals();
    if (ms.length) { closeModal(ms[ms.length - 1]); return; }
    if (sideOpen()) {
      var bd = D.querySelector('.fixed.inset-0.z-\\[55\\]');
      if (bd) bd.click();
      return;
    }
    if (!isHome()) { var h = homeBtn(); if (h) h.click(); }
  }

  function sync() {
    timer = 0;
    if (ignore) return;
    var d = depth();
    if (d > pushed) {
      while (pushed < d) { history.pushState({ qa: pushed + 1 }, ''); pushed++; }
    } else if (d < pushed) {
      ignore = 1;
      var n = pushed - d; pushed = d;
      history.go(-n);
      setTimeout(function () { ignore = 0; }, 600);
    }
  }
  function later() { if (!timer) timer = setTimeout(sync, 120); }

  window.addEventListener('popstate', function () {
    if (ignore) { ignore = 0; return; }
    if (pushed > 0) pushed--;
    goBackOne();
    setTimeout(sync, 350);
  });

  /* ---------- 5. Side menu + Show panel ---------- */
  var OKT = /kadavulmattum/.test(location.hostname) ? 'மூடு' : (/ekkhuda/.test(location.hostname) ? 'बंद करें' : 'Close');
  var st5 = D.createElement('style');
  st5.textContent = '.ga-show-panel .gx-top{position:sticky;top:-12px;z-index:3;display:flex;justify-content:flex-end;align-items:center;margin:-12px -8px 2px;padding:6px 10px 2px;background:var(--card);border-radius:22px 22px 0 0}' +
    '.ga-show-panel .gx-ok{flex:none}';
  (D.head || D.documentElement).appendChild(st5);
  function menuAway() {
    if (!sideOpen() || !modals().length) return;
    var bd = D.querySelector('.fixed.inset-0.z-\\[55\\]');
    if (bd) bd.click();
  }
  function showOk() {
    var ps = D.querySelectorAll('.ga-show-panel');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.getBoundingClientRect().top < 8) p.style.top = '8px';
      if (p.querySelector('.gx-top')) continue;
      var t = D.createElement('div'); t.className = 'gx-top';
      var b = D.createElement('button'); b.type = 'button'; b.className = 'icon-btn gx-ok'; b.setAttribute('aria-label', OKT); b.title = OKT; b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"></path></svg>';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var mb = D.querySelector('.gqd-mb');
        if (mb) { mb.click(); return; }
        var tg = D.querySelector('button.ga-show-btn.on');
        if (tg) tg.click();
        else D.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      });
      t.appendChild(b); p.insertBefore(t, p.firstChild);
    }
  }

  /* ---------- watcher ---------- */
  var mo = new MutationObserver(function () { addSliders(); menuAway(); showOk(); later(); });
  function start() {
    mo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    addSliders(); later();
  }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
})();
