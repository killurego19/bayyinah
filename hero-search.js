/* Home hero (25-11-2026): a gold "Go" arrow inside the search box, a clear "or" line, and a quieter
   outlined "Ask Bayyinah" button, so readers don't tap Ask by mistake after typing a search.
   v3: the same Go arrow in the top "Search the Quran" bar and the side-menu chapter search.
   Undo: remove this script tag from /quran/index.html. */
(function () {
  var css =
    '.cl-hero .cl-sbox input.search-input{padding-right:58px !important}' +
    '.cl-go{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;cursor:pointer;' +
      'background:var(--accent);color:var(--bg-soft);box-shadow:0 2px 8px rgba(0,0,0,.18);transition:opacity .2s,transform .15s}' +
    '.cl-go:active{transform:translateY(-50%) scale(.94)}' +
    '.cl-go.cl-empty{opacity:.38;box-shadow:none}' +
    '.cl-go svg{width:20px;height:20px}' +
    '.cl-sm-box input.search-input{padding-right:40px !important}' +
    '.cl-go.cl-sm{width:28px;height:28px;right:5px;box-shadow:none}' +
    '.cl-go.cl-sm svg{width:15px;height:15px}' +
    '.cl-go.cl-side{right:17px;top:calc(50% - 4px)}' +
    '.cl-sm-box.cl-tiny .cl-go{display:none}.cl-sm-box.cl-tiny input.search-input{padding-right:12px !important}' +
    /* the "or" line between search and Ask (was hidden by classic.css) */
    'main > section.paper-dots > div.max-w-xs.cl-or{display:flex !important;margin:22px auto 14px !important;max-width:240px}' +
    '.cl-or > span:nth-child(2){letter-spacing:.14em;text-transform:uppercase;font-size:11px !important;color:var(--muted) !important}' +
    '.cl-or > span:first-child,.cl-or > span:last-child{background:linear-gradient(90deg,transparent,var(--line-strong,var(--line))) !important}' +
    '.cl-or > span:last-child{background:linear-gradient(90deg,var(--line-strong,var(--line)),transparent) !important}' +
    /* Ask Bayyinah: outlined, smaller, clearly a second choice */
    'button.cl-ask{background:transparent !important;color:var(--accent) !important;border:1.5px solid var(--accent) !important;' +
      'padding:9px 20px !important;font-size:14px !important;font-weight:600 !important;box-shadow:none !important;max-width:100%}' +
    'html button.cl-ask.cl-ask,html.dark button.cl-ask.cl-ask,html button.cl-ask.cl-ask *{color:var(--accent) !important}' +
    'button.cl-ask:hover{background:color-mix(in srgb,var(--accent) 10%,transparent) !important}' +
    /* calmer spacing in the hero */
    '.cl-hero .ga-greet{margin-bottom:14px}' +
    '.cl-hero > p.mb-7{margin-bottom:22px !important;opacity:.85}';
  var st = document.createElement('style'); st.id = 'cl-hero-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var LBL = /kadavulmattum/.test(location.hostname) ? 'தேடு' : (/ekkhuda/.test(location.hostname) ? 'खोजें' : 'Search');
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M13 6l6 6-6 6"></path></svg>';

  function setup() {
    var inp = null, all = document.querySelectorAll('input.search-input');
    for (var i = 0; i < all.length; i++) { if (all[i].closest('.ws-card')) { inp = all[i]; break; } }
    if (!inp) return;
    var card = inp.closest('.ws-card'), box = inp.parentElement;
    card.classList.add('cl-hero'); box.classList.add('cl-sbox');
    [].forEach.call(card.children, function (c) {
      if (c.tagName === 'DIV' && c.classList.contains('max-w-xs') && c.getAttribute('aria-hidden') === 'true') c.classList.add('cl-or');
      if (c.tagName === 'BUTTON' && !c.closest('.cl-sbox')) c.classList.add('cl-ask');
    });
    var go = box.querySelector('.cl-go');
    if (!go) {
      go = document.createElement('button');
      go.type = 'button'; go.className = 'cl-go cl-empty'; go.setAttribute('aria-label', LBL); go.title = LBL; go.innerHTML = ARROW;
      go.addEventListener('click', function () {
        if (!inp.value.trim()) { inp.focus(); return; }
        var s = box.querySelector('button[aria-label="Search"]:not(.cl-go)') || box.querySelector('button:not(.cl-go)');
        if (s) s.click();
        else inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
      });
      box.appendChild(go);
    }
    go.classList.toggle('cl-empty', !inp.value.trim());
    if (!inp.dataset.clGo) {
      inp.dataset.clGo = '1';
      inp.addEventListener('input', function () { var g = box.querySelector('.cl-go'); if (g) g.classList.toggle('cl-empty', !inp.value.trim()); });
    }
  }
  /* Same small gold arrow for the top "Search the Quran" bar and the side-menu chapter search. */
  function smallGo(inp, extra, act) {
    var box = inp.parentElement;
    box.classList.add('cl-sm-box');
    var go = box.querySelector('.cl-go');
    if (!go) {
      go = document.createElement('button');
      go.type = 'button'; go.className = 'cl-go cl-sm cl-empty ' + extra; go.setAttribute('aria-label', LBL); go.title = LBL; go.innerHTML = ARROW;
      go.addEventListener('mousedown', function (e) { e.preventDefault(); });   /* keep the keyboard/focus */
      go.addEventListener('click', function () { if (!inp.value.trim()) { inp.focus(); return; } act(inp, box); });
      box.appendChild(go);
    }
    go.classList.toggle('cl-empty', !inp.value.trim());
    box.classList.toggle('cl-tiny', inp.offsetWidth > 0 && inp.offsetWidth < 150);
    if (!inp.dataset.clGo) {
      inp.dataset.clGo = '1';
      inp.addEventListener('input', function () { var g = box.querySelector('.cl-go'); if (g) g.classList.toggle('cl-empty', !inp.value.trim()); });
    }
  }
  function setupSmall() {
    [].forEach.call(document.querySelectorAll('input.search-input'), function (inp) {
      if (inp.closest('.ws-card')) return;
      if (inp.closest('aside')) {
        smallGo(inp, 'cl-side', function (i) {
          var row = [].slice.call(document.querySelectorAll('aside .chap-row')).filter(function (r) { return r.offsetParent !== null; })[0];
          if (row) row.click(); else i.focus();
        });
      } else if (inp.closest('header')) {
        smallGo(inp, 'cl-top', function (i, box) {
          var s = box.querySelector('button[aria-label="Search"]:not(.cl-go)') || box.querySelector('button:not(.cl-go)');
          if (s) s.click();
          else i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
        });
      }
    });
  }
  function all() { try { setup(); } catch (e) {} try { setupSmall(); } catch (e) {} }
  function start() { all(); setInterval(all, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
