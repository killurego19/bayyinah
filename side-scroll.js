/* Side menu: the whole menu scrolls as one; only the title and Verse | Word | Reading stay pinned (26-11-2026).
   Also: when a chapter row has no Tamil/Hindi line, keep the verse count clear of the Arabic name. */
(function () {
  'use strict';
  var css = document.createElement('style'); css.id = 'side-scroll-css';
  css.textContent =
    'html body aside.sidebar{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}' +
    'html body aside.sidebar>*{flex-shrink:0}' +
    'html body aside.sidebar>.overflow-y-auto{overflow:visible!important;flex:none!important;height:auto!important;max-height:none!important}' +
    'html body aside.sidebar>.ss-pin{position:sticky;z-index:4;background:var(--ss-bg,inherit)}' +
    'html body aside.sidebar>.ss-pin-last{box-shadow:0 8px 10px -8px rgba(0,0,0,.35);padding-bottom:8px}' +
    'html body .sidebar .chap-row[data-n] .flex-1:has(>.chap-top:only-child){padding-bottom:14px}' +
    'html body aside.sidebar>.ux-mode-label{display:none!important}';   /* small "View" label removed (owner, 26-11-2026) */
  document.head.appendChild(css);

  function pin() {
    var a = document.querySelector('aside.sidebar'); if (!a) return;
    var bg = getComputedStyle(a).backgroundColor;
    if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') bg = getComputedStyle(document.body).backgroundColor;
    if (a.style.getPropertyValue('--ss-bg') !== bg) a.style.setProperty('--ss-bg', bg);
    var list = [a.firstElementChild, a.querySelector(':scope > .ux-mode-label'), a.querySelector(':scope > .ux-mode')].filter(Boolean);
    var top = 0, last = null;
    list.forEach(function (el) {
      if (!el.classList.contains('ss-pin')) el.classList.add('ss-pin');
      if (getComputedStyle(el).display === 'none') return;
      var t = top + 'px'; if (el.style.top !== t) el.style.top = t;
      top += el.offsetHeight; last = el;
    });
    list.forEach(function (el) {
      var want = el === last;
      if (el.classList.contains('ss-pin-last') !== want) el.classList.toggle('ss-pin-last', want);
    });
  }
  var q = false;
  function queue() { if (q) return; q = true; requestAnimationFrame(function () { q = false; pin(); }); }
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(queue).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });   /* Day / Night */
  window.addEventListener('resize', queue);
  pin();
})();
