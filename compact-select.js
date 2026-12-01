/* Compact picker for dropdowns (<select>) in the Quran app.
   Replaces the phone's full-screen list with a small panel: title, close
   button, scrollable options. The real <select> keeps its value; the choice
   is passed back with a normal "change" event, so the app works as before. */
(function () {
  'use strict';
  var css =
    '.cs-back{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.42);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .18s}' +
    '.cs-back.on{opacity:1}' +
    '.cs-box{width:min(380px,100%);max-height:min(70vh,520px);display:flex;flex-direction:column;border-radius:18px;overflow:hidden;' +
    'background:var(--card);color:var(--ink);border:1px solid color-mix(in srgb,var(--gold) 30%,var(--line));' +
    'box-shadow:0 24px 60px -16px rgba(0,0,0,.5);transform:translateY(12px) scale(.98);transition:transform .2s}' +
    '.cs-back.on .cs-box{transform:none}' +
    '.cs-head{display:flex;align-items:center;gap:10px;padding:12px 10px 10px 18px;border-bottom:1px solid var(--line)}' +
    '.cs-title{flex:1;font:700 11px/1.2 Inter,-apple-system,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}' +
    '.cs-x{width:34px;height:34px;border-radius:50%;border:0;background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink);display:grid;place-items:center;cursor:pointer;flex:none}' +
    '.cs-x svg{width:16px;height:16px}' +
    '.cs-list{overflow-y:auto;overscroll-behavior:contain;padding:6px}' +
    '.cs-opt{width:100%;display:flex;align-items:center;gap:12px;padding:11px 12px;border:0;border-radius:12px;background:none;color:var(--ink);' +
    'font:500 15px/1.3 Inter,-apple-system,sans-serif;text-align:left;cursor:pointer}' +
    '.cs-opt + .cs-opt{margin-top:2px}' +
    '.cs-opt:hover,.cs-opt:focus-visible{background:color-mix(in srgb,var(--gold) 10%,transparent);outline:none}' +
    '.cs-opt .cs-dot{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid color-mix(in srgb,var(--ink) 30%,transparent);display:grid;place-items:center}' +
    '.cs-opt.sel{background:color-mix(in srgb,var(--gold) 14%,transparent);font-weight:700}' +
    '.cs-opt.sel .cs-dot{border-color:var(--gold)}' +
    '.cs-opt.sel .cs-dot::after{content:"";width:8px;height:8px;border-radius:50%;background:var(--gold)}' +
    '.cs-opt:disabled{opacity:.4;cursor:default}' +
    '@media (max-width:520px){.cs-back{align-items:flex-end;padding:0}' +
    '.cs-box{width:100%;max-height:62vh;border-radius:20px 20px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}' +
    '.cs-back .cs-box{transform:translateY(40px)}.cs-back.on .cs-box{transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.cs-back,.cs-box{transition:none}}';
  var st = document.createElement('style');
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var open = null, lastPointer = 0;

  function titleFor(sel) {
    var p = sel.previousElementSibling;
    if (p && p.textContent && p.textContent.length < 60) return p.textContent.trim();
    return sel.getAttribute('aria-label') || sel.title || 'Choose';
  }
  function setValue(sel, v) {
    if (sel.value === v) return;
    var d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    d.set.call(sel, v);
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function close() {
    if (!open) return;
    var o = open; open = null;
    o.back.classList.remove('on');
    document.removeEventListener('keydown', o.key, true);
    setTimeout(function () { o.back.remove(); }, 200);
    try { o.sel.focus({ preventScroll: true }); } catch (e) {}
  }
  function show(sel) {
    if (open) close();
    var back = document.createElement('div');
    back.className = 'cs-back';
    back.innerHTML = '<div class="cs-box" role="dialog" aria-modal="true"><div class="cs-head"><div class="cs-title"></div>' +
      '<button type="button" class="cs-x" aria-label="Close">' + X + '</button></div><div class="cs-list" role="listbox"></div></div>';
    back.querySelector('.cs-title').textContent = titleFor(sel);
    var list = back.querySelector('.cs-list'), selBtn = null;
    Array.prototype.forEach.call(sel.options, function (op) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cs-opt' + (op.value === sel.value ? ' sel' : '');
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', op.value === sel.value ? 'true' : 'false');
      b.disabled = op.disabled;
      b.innerHTML = '<span class="cs-dot"></span><span></span>';
      b.lastChild.textContent = op.textContent;
      b.addEventListener('click', function () { setValue(sel, op.value); close(); });
      list.appendChild(b);
      if (op.value === sel.value) selBtn = b;
    });
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    back.querySelector('.cs-x').addEventListener('click', close);
    var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } };
    document.addEventListener('keydown', key, true);
    document.body.appendChild(back);
    open = { back: back, sel: sel, key: key };
    requestAnimationFrame(function () {
      back.classList.add('on');
      if (selBtn) { selBtn.scrollIntoView({ block: 'center' }); }
      try { (selBtn || back.querySelector('.cs-x')).focus({ preventScroll: true }); } catch (e) {}
    });
  }
  function isOurs(t) { return t && t.tagName === 'SELECT' && !t.multiple && !t.disabled && !t.closest('[data-native-select]'); }
  function grab(e) {
    var t = e.target;
    if (!isOurs(t)) return;
    lastPointer = Date.now();
    e.preventDefault();
    if (e.type === 'pointerdown' || e.type === 'mousedown' && !open) {
      if (!open || open.sel !== t) show(t);
    }
  }
  document.addEventListener('pointerdown', grab, true);
  document.addEventListener('mousedown', function (e) { if (isOurs(e.target)) e.preventDefault(); }, true);
  document.addEventListener('touchstart', function (e) { if (isOurs(e.target)) { lastPointer = Date.now(); } }, { capture: true, passive: true });
  document.addEventListener('touchend', function (e) { if (isOurs(e.target)) { e.preventDefault(); if (!open) show(e.target); } }, { capture: true, passive: false });
  document.addEventListener('click', function (e) { if (isOurs(e.target)) e.preventDefault(); }, true);
  /* a tap that still focuses the select must not open the phone's own list */
  document.addEventListener('focusin', function (e) {
    if (isOurs(e.target) && Date.now() - lastPointer < 800) { try { e.target.blur(); } catch (x) {} }
  }, true);
  /* keyboard users: Enter / Space / Alt+Down opens the compact list too */
  document.addEventListener('keydown', function (e) {
    if (!isOurs(e.target) || open) return;
    if (e.key === 'Enter' || e.key === ' ' || (e.altKey && e.key === 'ArrowDown')) { e.preventDefault(); show(e.target); }
  }, true);
})();
