/* Compact bottom player. app.js publishes window.__qp on every render:
   {cur:"s:a"|null, cont, paused, pause, resume, stop, range}, fires "qp",
   and keeps window.__qpEnd = [toSurah, toAyah] for continuous play. */
(function () {
  'use strict';
  var SVG = {
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/>',
    pause: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/>',
    prev: '<path d="M6 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M19 6.2v11.6a.9.9 0 0 1-1.38.76L9.2 13.1a1.3 1.3 0 0 1 0-2.2l8.42-5.46A.9.9 0 0 1 19 6.2z" fill="currentColor"/>',
    next: '<path d="M18 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 6.2v11.6a.9.9 0 0 0 1.38.76l8.42-5.46a1.3 1.3 0 0 0 0-2.2L6.38 5.44A.9.9 0 0 0 5 6.2z" fill="currentColor"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + SVG[n] + '</svg>'; }
  function counts() { try { return VERSE_COUNTS; } catch (e) { return null; } }
  function sura(n) { try { return surahs[n - 1] || null; } catch (e) { return null; } }
  function shortName(s) { return String(s || '').replace(/\s*\(.*\)\s*$/, ''); }
  var host = location.hostname;
  var lang = /kadavulmattum/.test(host) ? 'ta' : /ekkhuda/.test(host) ? 'hi' : 'en';

  var el, bar, badge, nameEl, sub, bPlay, bPrev, bNext, hideT = null, single = false, last = '';
  var cur = null; /* [s, a] */

  function build() {
    el = document.createElement('div');
    el.className = 'qp';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Recitation player');
    el.innerHTML =
      '<div class="qp-bar"></div>' +
      '<button type="button" class="qp-info" title="Go to this verse"><span class="qp-badge"></span>' +
      '<span class="qp-text"><span class="qp-name"></span><span class="qp-sub"></span></span></button>' +
      '<div class="qp-ctl">' +
      '<button type="button" class="qp-btn qp-prev" aria-label="Previous verse" title="Previous verse">' + icon('prev') + '</button>' +
      '<button type="button" class="qp-btn qp-main" aria-label="Pause">' + icon('pause') + '</button>' +
      '<button type="button" class="qp-btn qp-next" aria-label="Next verse" title="Next verse">' + icon('next') + '</button>' +
      '<button type="button" class="qp-btn qp-x" aria-label="Stop" title="Stop">' + icon('x') + '</button>' +
      '</div>';
    document.body.appendChild(el);
    bar = el.querySelector('.qp-bar');
    badge = el.querySelector('.qp-badge');
    nameEl = el.querySelector('.qp-name');
    sub = el.querySelector('.qp-sub');
    bPlay = el.querySelector('.qp-main');
    bPrev = el.querySelector('.qp-prev');
    bNext = el.querySelector('.qp-next');
    bPlay.addEventListener('click', toggle);
    bPrev.addEventListener('click', function () { step(-1); });
    bNext.addEventListener('click', function () { step(1); });
    el.querySelector('.qp-x').addEventListener('click', stop);
    el.querySelector('.qp-info').addEventListener('click', goTo);
  }

  function api() { return window.__qp || null; }
  function toggle() { var q = api(); if (!q) return; q.paused ? q.resume() : q.pause(); }
  function stop() { var q = api(); if (q) q.stop(); }
  function goTo() {
    if (!cur) return;
    var v = document.getElementById('v-' + cur[0] + '-' + cur[1]);
    if (v) v.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function neighbour(d) {
    var C = counts(); if (!C || !cur) return null;
    var s = cur[0], a = cur[1] + d;
    if (a < 1) { s--; if (s < 1) return null; a = C[s - 1]; }
    else if (a > C[s - 1]) { s++; if (s > 114) return null; a = 1; }
    return [s, a];
  }
  function before(x, y) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); }
  function step(d) {
    var q = api(), n = neighbour(d); if (!q || !n || !q.range) return;
    var C = counts(), end;
    if (single) end = n;
    else {
      end = window.__qpEnd || [cur[0], C[cur[0] - 1]];
      if (before(end, n)) end = [n[0], C[n[0] - 1]];
    }
    var keep = single;
    q.range({ fromS: n[0], fromA: n[1], toS: end[0], toA: end[1] });
    single = keep;
  }

  function show(on) {
    if (on) {
      if (hideT) { clearTimeout(hideT); hideT = null; }
      el.classList.add('on'); document.body.classList.add('qp-on');
    } else if (!hideT && el.classList.contains('on')) {
      hideT = setTimeout(function () {
        hideT = null;
        el.classList.remove('on'); document.body.classList.remove('qp-on');
        single = false; cur = null; last = '';
        setSession(false);
      }, 700);
    }
  }

  function update() {
    var q = api(); if (!q || !el) return;
    var key = (q.cur || '') + '|' + (q.cont ? 1 : 0) + '|' + (q.paused ? 1 : 0);
    if (key === last) return;
    var wasOn = !!cur;
    last = key;
    if (!q.cur) { show(false); return; }
    var p = String(q.cur).split(':'), s = +p[0], a = +p[1];
    if (!s || !a) { show(false); return; }
    if (!wasOn && !hideT) single = !q.cont;
    cur = [s, a];
    var C = counts(), total = C ? C[s - 1] : 0, info = sura(s) || {};
    badge.textContent = s + ':' + a;
    nameEl.textContent = shortName(info.en) || ('Chapter ' + s);
    var local = lang !== 'en' && info[lang] ? ' · ' + shortName(info[lang]) : '';
    sub.innerHTML = '';
    sub.appendChild(document.createTextNode(lang === 'ta' ? 'வசனம் ' : lang === 'hi' ? 'आयत ' : 'Verse '));
    var b = document.createElement('b'); b.textContent = a; sub.appendChild(b);
    sub.appendChild(document.createTextNode((total ? (lang === 'en' ? ' of ' : ' / ') + total : '') + local));
    bar.style.width = total ? (Math.max(2, a / total * 100)) + '%' : '0';
    el.classList.toggle('paused', !!q.paused);
    bPlay.innerHTML = icon(q.paused ? 'play' : 'pause');
    bPlay.setAttribute('aria-label', q.paused ? 'Play' : 'Pause');
    bPlay.title = q.paused ? 'Play' : 'Pause';
    bPrev.disabled = !neighbour(-1);
    bNext.disabled = !neighbour(1);
    show(true);
    setSession(true, info, s, a, q.paused);
  }

  /* lock-screen / headset controls where the phone supports them */
  var msDone = false;
  function setSession(on, info, s, a, paused) {
    var ms = navigator.mediaSession; if (!ms) return;
    try {
      if (!on) { ms.playbackState = 'none'; return; }
      if (window.MediaMetadata) {
        ms.metadata = new MediaMetadata({
          title: shortName(info.en) + ' ' + s + ':' + a,
          artist: 'Quran',
          album: info.ar || '',
          artwork: [{ src: '/quran/icons/icon-512.png', sizes: '512x512', type: 'image/png' }]
        });
      }
      ms.playbackState = paused ? 'paused' : 'playing';
      {
        msDone = true; /* re-claim the lock-screen controls on every update (another player may have taken them) */
        ms.setActionHandler('play', function () { var q = api(); if (q && q.paused) q.resume(); });
        ms.setActionHandler('pause', function () { var q = api(); if (q && !q.paused) q.pause(); });
        ms.setActionHandler('previoustrack', function () { step(-1); });
        ms.setActionHandler('nexttrack', function () { step(1); });
        try { ms.setActionHandler('stop', function () { stop(); }); } catch (e2) {}
      }
    } catch (e) {}
  }

  var queued = false;
  function queue() {
    if (queued) return; queued = true;
    setTimeout(function () { queued = false; update(); }, 30);
  }
  function start() { build(); window.addEventListener('qp', queue); queue(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
