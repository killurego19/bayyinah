/* Chapter heading (v2): React keeps and updates its own text nodes in
   .eyebrow ("Chapter 1 · Meccan · 7 verses"). We never touch them: they are
   hidden by CSS (font-size 0) and a decorated copy (.hl-wrap) is appended
   and rebuilt whenever that text changes (next / previous chapter). */
(function () {
  'use strict';
  function span(cls, txt) {
    var s = document.createElement('span');
    s.className = cls;
    if (txt) s.textContent = txt;
    return s;
  }
  function orn() {
    var i = document.createElement('i');
    i.className = 'hl-orn';
    i.setAttribute('aria-hidden', 'true');
    i.textContent = '✦';
    return i;
  }
  function ownText(e) {
    var t = '';
    for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue;
    return t.trim();
  }
  function fix(e) {
    if (!e.closest('section.ws-card')) return;
    var raw = ownText(e);
    var w = e.querySelector(':scope > .hl-wrap');
    if (w && w.getAttribute('data-src') === raw) return;
    var p = raw.split('·').map(function (s) { return s.trim(); });
    if (p.length < 3) { if (w) w.remove(); e.classList.remove('hl-on'); return; }
    if (!w) {
      w = span('hl-wrap');
      w.setAttribute('aria-hidden', 'true');
      e.appendChild(w);
    }
    w.setAttribute('data-src', raw);
    w.textContent = '';
    var t = span('hl-type');
    t.appendChild(orn());
    t.appendChild(span('hl-word', p[1]));
    t.appendChild(orn());
    var m = span('hl-meta');
    m.appendChild(span('hl-ch', p[0]));
    m.appendChild(span('hl-dot'));
    m.appendChild(span('hl-v', p.slice(2).join(' · ')));
    w.appendChild(t);
    w.appendChild(m);
    e.classList.add('hl-on');
  }
  var queued = false;
  function scan() {
    queued = false;
    var n = document.querySelectorAll('.eyebrow[data-type]');
    for (var i = 0; i < n.length; i++) fix(n[i]);
  }
  function queue() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || setTimeout)(scan);
  }
  function start() {
    scan();
    new MutationObserver(queue).observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['data-type']
    });
  }
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
