/* Bayyinah extras (25-11-2026): styles for formatted answers, step-by-step progress while waiting,
   and Copy / Share / helpful / not helpful under each answer. Undo: remove this script tag. */
(function () {
  var L = /ekkhuda/.test(location.hostname) ? 'hi' : (/kadavulmattum/.test(location.hostname) ? 'ta' : 'en');
  function lang() { try { return localStorage.getItem('bayyinahAnsLang') || L; } catch (e) { return L; } }
  var T = {
    en: { s: ['Finding the verses…', 'Reading the verses…', 'Writing the answer…', 'Almost ready…'], copy: 'Copy', copied: 'Copied', share: 'Share', good: 'Helpful', bad: 'Not helpful', thanks: 'Thank you — JazakAllah khair' },
    ta: { s: ['வசனங்களைத் தேடுகிறது…', 'வசனங்களை வாசிக்கிறது…', 'பதிலை எழுதுகிறது…', 'கிட்டத்தட்ட தயார்…'], copy: 'நகலெடு', copied: 'நகலெடுக்கப்பட்டது', share: 'பகிர்', good: 'பயனுள்ளது', bad: 'பயனில்லை', thanks: 'நன்றி' },
    hi: { s: ['आयतें खोजी जा रही हैं…', 'आयतें पढ़ी जा रही हैं…', 'जवाब लिखा जा रहा है…', 'लगभग तैयार…'], copy: 'कॉपी', copied: 'कॉपी हो गया', share: 'शेयर', good: 'मददगार', bad: 'मददगार नहीं', thanks: 'शुक्रिया' }
  };
  function t() { return T[lang()] || T.en; }

  var css =
    '.bq-ans .md{white-space:normal}' +
    '.bq-ans .md-p{margin:0 0 .7em;white-space:pre-wrap}' +
    '.bq-ans .md-h{font-family:var(--cl-serif-en,Georgia),serif;font-weight:600;font-size:1.06em;color:var(--accent-deep,var(--accent));margin:1.05em 0 .45em;padding-bottom:.25em;border-bottom:1px solid var(--line)}' +
    '.bq-ans .md-h:first-child{margin-top:0}' +
    '.bq-ans .md-q{margin:.5em 0 .8em;padding:.55em .85em;border-left:3px solid var(--gold,var(--accent));background:color-mix(in srgb,var(--gold,var(--accent)) 8%,transparent);border-radius:0 10px 10px 0;font-style:italic;white-space:pre-wrap}' +
    '.bq-ans .md-l{margin:.2em 0 .8em;padding-left:1.35em}.bq-ans ul.md-l{list-style:disc}.bq-ans ol.md-l{list-style:decimal}.bq-ans .md-l li{margin:.25em 0;white-space:pre-wrap}' +
    '.bq-ans .md-tw{overflow-x:auto;margin:.4em 0 .9em}' +
    '.bq-ans .md-t{border-collapse:collapse;width:100%;font-size:.93em}' +
    '.bq-ans .md-t th,.bq-ans .md-t td{border:1px solid var(--line);padding:.4em .55em;text-align:left;vertical-align:top}' +
    '.bq-ans .md-t th{background:color-mix(in srgb,var(--accent) 9%,transparent);font-weight:600}' +
    '.bq-ans .md-hr{border:0;border-top:1px solid var(--line);margin:.9em 0}' +
    '.bq-bar{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;padding-top:8px;border-top:1px dashed var(--line);white-space:normal}' +
    '.bq-bar button{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:999px;padding:4px 10px;font-size:12px;cursor:pointer}' +
    '.bq-bar button:hover{color:var(--accent);border-color:var(--accent)}' +
    '.bq-bar button.on{color:var(--accent);border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,transparent)}' +
    '.bq-bar svg{width:13px;height:13px}' +
    '.bq-bar .bq-note{font-size:12px;color:var(--muted);align-self:center}';
  var st = document.createElement('style'); st.id = 'bq-plus-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var SV = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var IC = {
    copy: SV('<rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path>'),
    share: SV('<path d="M12 15V3"></path><path d="M7.5 7.5 12 3l4.5 4.5"></path><path d="M4.5 14v6.5h15V14"></path>'),
    up: SV('<path d="M7 10v11H3V10z"></path><path d="M7 10l4-8c1.7 0 3 1.3 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7"></path>'),
    down: SV('<path d="M17 14V3h4v11z"></path><path d="M17 14l-4 8c-1.7 0-3-1.3-3-3v-4H4.5a2 2 0 0 1-2-2.3l1.4-8A2 2 0 0 1 5.9 3H17"></path>')
  };

  function question(ans) {
    var p = ans.previousElementSibling;
    while (p && p.classList && p.classList.contains('bq-ans')) p = p.previousElementSibling;
    return p ? String(p.innerText || '').trim().slice(0, 600) : '';
  }
  function answerText(ans) {
    var c = ans.cloneNode(true), b = c.querySelector('.bq-bar'); if (b) b.remove();
    return String(c.innerText || '').trim();
  }
  function btn(icon, label, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = IC[icon] + '<span>' + label + '</span>';
    b.addEventListener('click', function (e) { e.stopPropagation(); fn(b); });
    return b;
  }
  function addBar(ans) {
    if (ans.querySelector('.bq-bar')) return;
    var x = t(), bar = document.createElement('div'); bar.className = 'bq-bar';
    bar.appendChild(btn('copy', x.copy, function (b) {
      var txt = answerText(ans) + '\n\n— Bayyinah · ' + location.origin + '/quran/';
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
        b.querySelector('span').textContent = x.copied; setTimeout(function () { b.querySelector('span').textContent = x.copy; }, 1800);
      }).catch(function () {});
    }));
    bar.appendChild(btn('share', x.share, function () {
      var q = question(ans), txt = (q ? q + '\n\n' : '') + answerText(ans) + '\n\n— Bayyinah · ' + location.origin + '/quran/';
      if (navigator.share) navigator.share({ title: 'Bayyinah', text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt);
    }));
    var sent = false, note = document.createElement('span'); note.className = 'bq-note';
    function vote(v, b) {
      if (sent) return; sent = true; b.classList.add('on'); note.textContent = x.thanks;
      try {
        fetch('bayyinah-feedback.php', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ v: v, q: question(ans), a: answerText(ans).slice(0, 4000), lang: lang() }) });
      } catch (e) {}
    }
    bar.appendChild(btn('up', x.good, function (b) { vote('up', b); }));
    bar.appendChild(btn('down', x.bad, function (b) { vote('down', b); }));
    bar.appendChild(note);
    ans.appendChild(bar);
  }

  /* Progress: the app shows one fixed "Bayyinah is reflecting…" line; show the steps instead. */
  var waitStart = 0;
  function progress() {
    var w = null, cands = document.querySelectorAll('div.ws-card.inline-flex.items-center.gap-2');
    for (var i = 0; i < cands.length; i++) { if (cands[i].closest('.fixed')) { w = cands[i]; break; } }
    if (!w) { waitStart = 0; return; }
    if (!waitStart) waitStart = Date.now();
    var s = (Date.now() - waitStart) / 1000, steps = t().s;
    var msg = ' ' + steps[s < 2.5 ? 0 : s < 5 ? 1 : s < 14 ? 2 : 3];
    var tn = null;
    for (var j = w.childNodes.length - 1; j >= 0; j--) { if (w.childNodes[j].nodeType === 3 && w.childNodes[j].nodeValue.trim()) { tn = w.childNodes[j]; break; } }
    if (tn) { if (tn.nodeValue !== msg) tn.nodeValue = msg; }
  }

  function tick() {
    try { [].forEach.call(document.querySelectorAll('.bq-ans'), addBar); } catch (e) {}
    try { progress(); } catch (e) {}
  }
  function start() { setInterval(tick, 500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
