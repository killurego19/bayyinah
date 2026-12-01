/* prayers.js v6 — Quranic Prayers (28-11-2026), rebuilt from the owner's document
   "Quranic_Prayers_GodAlone.docx": 60 duas, each with Arabic, English & Tamil translation,
   English & Tamil transliteration (data: prayers-data.json). Hindi held back.
   Opens from My Collections (featured card) or the link #prayers.
*/
(function () {
  'use strict';
  var D = document, W = window, LS = W.localStorage;
  var host = location.hostname;
  var SITE = /kadavulmattum/.test(host) ? 'ta' : /ekkhuda/.test(host) ? 'hi' : 'en';
  var X = SITE === 'ta' ? 1 : SITE === 'hi' ? 2 : 0;
  function pick(a) { return a[X]; }
  var S = {
    title: pick(["Qur'anic Prayers", 'குர்ஆனிய பிரார்த்தனைகள்', 'क़ुरआनी दुआएँ']),
    sub: pick(['Prayers from the Quran — read, listen and share', 'குர்ஆனின் பிரார்த்தனைகள் — படிக்க, கேட்க, பகிர', 'क़ुरआन की दुआएँ — पढ़ें, सुनें, शेयर करें']),
    prayers: pick(['prayers', 'பிரார்த்தனைகள்', 'दुआएँ']),
    playAll: pick(['Play all', 'அனைத்தையும் கேட்க', 'सब सुनें']),
    recite: pick(['Recite', 'ஓதுக', 'सुनें']),
    pause: pick(['Pause', 'நிறுத்து', 'रोकें']),
    share: pick(['Share', 'பகிர்', 'शेयर']),
    copy: pick(['Copy', 'நகல்', 'कॉपी']),
    copied: pick(['Copied', 'நகலெடுக்கப்பட்டது', 'कॉपी हो गया']),
    open: pick(['Quran', 'குர்ஆன்', 'क़ुरआन']),
    openFull: pick(['Read in the Quran', 'குர்ஆனில் படிக்க', 'क़ुरआन में पढ़ें']),
    close: pick(['Close', 'மூடு', 'बंद करें']),
    view: pick(['Display', 'காட்சி', 'दिखावट']),
    arabic: pick(['Arabic', 'அரபி', 'अरबी']),
    translit: pick(['Transliteration', 'ஒலிபெயர்ப்பு', 'उच्चारण']),
    trans: pick(['Translation', 'மொழிபெயர்ப்பு', 'अनुवाद']),
    off: pick(['Off', 'இல்லை', 'बंद']),
    on: pick(['On', 'ஆம்', 'चालू']),
    loading: pick(['Loading…', 'ஏற்றுகிறது…', 'लोड हो रहा है…']),
    offline: pick(['Please check your connection and try again.', 'இணைப்பைச் சரிபார்த்து மீண்டும் முயலவும்.', 'कृपया इंटरनेट जाँचें और फिर कोशिश करें।']),
    shareImg: pick(['Share image', 'படமாகப் பகிர்', 'इमेज शेयर करें']),
    saveImg: pick(['Save image', 'படத்தைச் சேமி', 'इमेज सेव करें']),
    shareTxt: pick(['Share as text', 'உரையாகப் பகிர்', 'टेक्स्ट शेयर करें']),
    preparing: pick(['Preparing image…', 'படம் தயாராகிறது…', 'इमेज तैयार हो रही है…']),
    hiNote: 'हिंदी अनुवाद पूरा होने पर यहाँ जोड़ा जाएगा, इंशा अल्लाह। अभी अंग्रेज़ी दिखाया गया है।',
    cardSub: pick(['60 prayers · Arabic, transliteration & translation', '60 பிரார்த்தனைகள் · அரபி, ஒலிபெயர்ப்பு, மொழிபெயர்ப்பு', '60 दुआएँ · अरबी, उच्चारण और अनुवाद']),
    prev: pick(['Previous', 'முந்தையது', 'पिछला']),
    next: pick(['Next', 'அடுத்தது', 'अगला']),
    stop: pick(['Stop', 'நிறுத்து', 'बंद']),
    show: pick(['Show', 'காட்டு', 'दिखाएँ']),
    withEach: pick(['With each prayer', 'ஒவ்வொரு பிரார்த்தனையுடன்', 'हर दुआ के साथ']),
    tlEn: pick(['Transliteration', 'ஒலிபெயர்ப்பு (ஆங்கிலம்)', 'उच्चारण (अंग्रेज़ी)']),
    tlEnSub: pick(['Read the Arabic in Latin letters', 'அரபியை ஆங்கில எழுத்துகளில் படிக்க', 'अरबी को लैटिन अक्षरों में पढ़ें']),
    tlTa: pick(['Tamil transliteration', 'தமிழ் ஒலிபெயர்ப்பு', 'तमिल उच्चारण']),
    tlTaSub: pick(['Read the Arabic in Tamil letters', 'அரபியைத் தமிழ் எழுத்துகளில் படிக்க', 'अरबी को तमिल अक्षरों में पढ़ें']),
    translations: pick(['Translations', 'மொழிபெயர்ப்புகள்', 'अनुवाद']),
    soon: pick(['Coming soon, Insha Allah', 'விரைவில், இன்ஷா அல்லாஹ்', 'जल्द ही, इंशा अल्लाह']),
    size: pick(['Text size', 'எழுத்து அளவு', 'अक्षर का आकार']),
    sizeAr: pick(['Arabic', 'அரபி', 'अरबी']),
    sizeTr: pick(['Translation', 'மொழிபெயர்ப்பு', 'अनुवाद']),
    reset: pick(['Default', 'இயல்புநிலை', 'डिफ़ॉल्ट']),
    remembered: pick(['Your choices are remembered on this device.', 'உங்கள் தேர்வுகள் இந்தச் சாதனத்தில் நினைவில் வைக்கப்படும்.', 'आपकी पसंद इस डिवाइस पर याद रखी जाती है।'])
  };

  /* ---------- helpers ---------- */
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, html, label) { var b = el('button', cls); b.type = 'button'; b.innerHTML = html; if (label) { b.setAttribute('aria-label', label); b.title = label; } return b; }
  function lsj(k, d) { try { var v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lss(k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function clean(s) { return String(s || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }
  function arNum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function toast(msg) { var t = el('div', 'gqd-toast', msg); D.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1600); }
  function suraName(n) {
    try { var su = (typeof surahs !== 'undefined' && surahs) || W.surahs; var x = su[n - 1]; var nm = (SITE === 'ta' ? x.ta : SITE === 'hi' ? x.hi : x.en) || x.en; return String(nm).replace(/\s*\(.*\)\s*$/, ''); } catch (e) { return ''; }
  }
  function refLabel(it) {
    var a = it.refs[0].split(':'), b = it.refs[it.refs.length - 1].split(':');
    return a[0] + ':' + a[1] + (it.refs.length > 1 ? '–' + b[1] : '');
  }

  /* view settings: which parts to show */
  function view() {
    var l = lsj('quranLangs', { ar: true, en: true, ta: SITE === 'ta', hi: false });
    var d = { ar: true, tlen: SITE !== 'ta', tlta: SITE === 'ta', tr: [], fa: 28, ft: 16 };
    if (l.en) d.tr.push('en');
    if (l.ta) d.tr.push('ta');
    if (!d.tr.length) d.tr.push(SITE === 'ta' ? 'ta' : 'en');
    var v = lsj('quranDuaView', null);
    if (!v || typeof v !== 'object') return d;
    if (v.tl !== undefined && v.tlen === undefined) { v.tlen = v.tl === 'en'; v.tlta = v.tl === 'ta'; }
    var n = function (x, lo, hi, df) { x = +x; return x >= lo && x <= hi ? x : df; };
    return {
      ar: v.ar !== false,
      tlen: v.tlen === undefined ? d.tlen : !!v.tlen,
      tlta: v.tlta === undefined ? d.tlta : !!v.tlta,
      tr: Array.isArray(v.tr) ? v.tr.filter(function (x) { return x === 'en' || x === 'ta'; }) : d.tr,
      fa: n(v.fa, 20, 48, d.fa), ft: n(v.ft, 12, 26, d.ft)
    };
  }
  function tlList(v) { var o = []; if (v.tlen) o.push('en'); if (v.tlta) o.push('ta'); return o; }
  function applySize(root) { var v = view(); if (root) { root.style.setProperty('--gqd-fa', v.fa + 'px'); root.style.setProperty('--gqd-ft', v.ft + 'px'); } }

  var dataP = null;
  function data() {
    if (!dataP) dataP = fetch('prayers-data.json?v=1').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      j.items.forEach(function (it, i) { it.i = i; }); return j.items;
    });
    dataP.catch(function () { dataP = null; });
    return dataP;
  }

  /* ---------- icons ---------- */
  function ic(p, s) { return '<svg width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var I = {
    back: ic('<path d="M15 18l-6-6 6-6"/>', 20),
    play: ic('<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>'),
    pause: ic('<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>'),
    prev: ic('<path d="M18 6L9 12l9 6z" fill="currentColor" stroke="none"/><path d="M6 6v12"/>'),
    next: ic('<path d="M6 6l9 6-9 6z" fill="currentColor" stroke="none"/><path d="M18 6v12"/>'),
    stop: ic('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>'),
    chev: ic('<path d="M6 9l6 6 6-6"/>', 15),
    share: ic('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
    copy: ic('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>'),
    book: ic('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/>'),
    voice: ic('<path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>')
  };

  /* ---------- styles ---------- */
  var css = [
    '.gqd{position:fixed;inset:0;z-index:80;background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;opacity:0;transform:translateY(12px);transition:opacity .22s ease,transform .22s ease}',
    '.gqd.on{opacity:1;transform:none}',
    '.gqd-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;padding:8px 10px;padding-top:calc(8px + env(safe-area-inset-top));background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}',
    '.gqd-ib{width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none;padding:0}',
    '.gqd-tt{flex:1;min-width:0;font-family:var(--cl-serif-en),Georgia,serif;font-size:17px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.gqd-wrap{max-width:720px;margin:0 auto;padding:0 12px calc(130px + env(safe-area-inset-bottom))}',
    /* hero */
    '.gqd-hero{position:relative;text-align:center;margin:14px 0 6px;padding:26px 16px 22px;border-radius:24px;background:var(--card);border:1px solid var(--line-strong);box-shadow:var(--shadow-lg);overflow:hidden}',
    '.gqd-hero:before{content:"";position:absolute;inset:0;background-image:var(--pattern);opacity:.5;pointer-events:none}',
    '.gqd-hero>*{position:relative}',
    '.gqd-bis{font-family:UthmanicHafs,"Scheherazade New",serif;font-size:30px;line-height:1.7;color:var(--accent);margin:0}',
    '.gqd-h1{font-family:var(--cl-serif-en),Georgia,serif;font-size:24px;font-weight:600;color:var(--ink);margin:4px 0 4px}',
    '.gqd-sub{color:var(--muted);font-size:14px;line-height:1.5;margin:0 auto 14px;max-width:420px}',
    '.gqd-big{display:inline-flex;align-items:center;gap:9px;border:none;background:var(--accent);color:#fff;border-radius:99px;padding:12px 22px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:var(--shadow)}',
    'html.dark .gqd-big{color:#1a1408}',
    '.gqd-note{margin:10px 2px 0;padding:10px 14px;border-radius:14px;background:var(--bg-soft);border:1px dashed var(--line-strong);color:var(--ink-soft);font-size:13.5px;line-height:1.6}',
    /* cards */
    '.gqd-list{display:flex;flex-direction:column;gap:14px;margin-top:14px}',
    '.gqd-card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:14px 16px 6px;box-shadow:var(--shadow);transition:border-color .25s,box-shadow .25s;scroll-margin-top:80px}',
    '.gqd-card.now{border-color:var(--gold);box-shadow:0 0 0 3px color-mix(in srgb,var(--gold) 26%,transparent),var(--shadow-lg)}',
    '.gqd-hd{display:flex;align-items:center;gap:10px;margin-bottom:6px}',
    '.gqd-no{min-width:30px;height:30px;padding:0 6px;border-radius:99px;background:var(--emerald-soft);color:var(--accent-deep);font-size:13px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}',
    '.gqd-ref{font-size:13px;color:var(--muted);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.gqd-ref b{color:var(--accent);font-weight:700;margin-right:6px}',
    '.gqd-ar{direction:rtl;text-align:right;font-family:UthmanicHafs,"Scheherazade New",serif;font-size:var(--gqd-fa,28px);line-height:2.1;color:var(--ink);margin:6px 0 8px;word-spacing:2px}',
    '.gqd-an{display:inline-flex;align-items:center;justify-content:center;min-width:1.45em;height:1.45em;margin:0 4px;padding:0 3px;border:1px solid var(--gold);border-radius:99px;font-size:.5em;color:var(--accent);vertical-align:middle;line-height:1;font-family:inherit}',
    '.gqd-tl{margin:0 0 8px;font-size:calc(var(--gqd-ft,16px) - 1px);line-height:1.7;color:var(--accent-deep);font-style:italic}',
    'html.dark .gqd-tl{color:var(--gold)}',
    '.gqd-tl.ta{font-style:normal}',
    '.gqd-tr{margin:0 0 8px;font-size:var(--gqd-ft,16px);line-height:1.8;color:var(--ink-soft)}',
    '.gqd-tr.en{font-family:var(--cl-serif-en),Georgia,serif}',
    '.gqd-tr.ta,.gqd-tl.ta{font-family:var(--cl-serif-ta),"Noto Sans Tamil",sans-serif}',
    '.gqd-tr+.gqd-tr{padding-top:9px;border-top:1px dashed var(--line)}',
    '.gqd-tl+.gqd-tl{padding-top:6px}',
    '.gqd-vn{display:inline-block;min-width:1.4em;color:var(--accent);font-weight:700;font-size:.72em;font-style:normal;margin-right:5px;opacity:.85}',
    '.gqd-sep{display:flex;align-items:center;gap:8px;margin:10px 0 12px}',
    '.gqd-sep i{flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--line-strong))}',
    '.gqd-sep i:last-child{background:linear-gradient(90deg,var(--line-strong),transparent)}',
    '.gqd-sep b{width:7px;height:7px;transform:rotate(45deg);border:1px solid var(--gold);background:var(--card)}',
    '.gqd-act{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);margin:8px -16px 0}',
    '.gqd-a{display:flex;flex-direction:column;align-items:center;gap:3px;border:none;background:transparent;color:var(--ink-soft);font-size:11.5px;padding:10px 2px 9px;cursor:pointer}',
    '.gqd-a svg{color:var(--accent)}',
    '.gqd-a:active{background:var(--bg-soft)}',
    '.gqd-a.on{color:var(--accent);font-weight:700}',
    '.gqd-a+.gqd-a{border-left:1px solid var(--line)}',
    '.gqd-end{text-align:center;color:var(--muted);font-size:13px;margin:26px 0 0}',
    '.gqd-end span{display:block;font-family:UthmanicHafs,"Scheherazade New",serif;font-size:26px;color:var(--accent);margin-bottom:2px}',
    /* view sheet */
    '.gqd-sh{position:fixed;inset:0;z-index:92;background:rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center}',
    '.gqd-sb{width:min(560px,100%);background:var(--card);border-radius:22px 22px 0 0;padding:10px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.2);animation:qpUp .2s ease both}',
    '@keyframes qpUp{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}',
    '.gqd-grab{width:42px;height:4px;border-radius:4px;background:var(--line-strong);margin:0 auto 10px}',
    '.gqd-sbt{font-weight:700;font-size:16px;color:var(--ink);margin:0 2px 8px}',
    '.gqd-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 2px;border-top:1px solid var(--line)}',
    '.gqd-row>span{font-size:14.5px;color:var(--ink)}',
    '.gqd-seg{display:inline-flex;border:1px solid var(--line-strong);border-radius:99px;overflow:hidden;flex:none}',
    '.gqd-seg button{border:none;background:transparent;color:var(--ink-soft);padding:8px 13px;font-size:13px;cursor:pointer}',
    '.gqd-seg button+button{border-left:1px solid var(--line-strong)}',
    '.gqd-seg button.on{background:var(--accent);color:#fff;font-weight:700}',
    'html.dark .gqd-seg button.on{color:#1a1408}',
    '.gqd-done{display:block;width:100%;margin-top:12px;border:none;border-radius:14px;background:var(--accent);color:#fff;font-weight:700;font-size:15px;padding:12px;cursor:pointer}',
    'html.dark .gqd-done{color:#1a1408}',
    /* player */
    '.gqd-pl{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:88;width:min(560px,calc(100% - 16px));background:var(--card);border:1px solid var(--line-strong);border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:10px 12px 12px}',
    '.gqd-pi{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted);margin:0 4px 7px}',
    '.gqd-pi b{color:var(--accent)}',
    '.gqd-pi .l{margin-left:auto;font-size:11px;letter-spacing:.6px;text-transform:uppercase;color:var(--accent-deep)}',
    '.gqd-pb{height:3px;border-radius:3px;background:var(--line);margin:0 4px 9px;overflow:hidden}',
    '.gqd-pb i{display:block;height:100%;width:0;background:var(--gold);transition:width .3s}',
    '.gqd-pc{display:flex;align-items:center;justify-content:center;gap:10px}',
    '.gqd-pc .gqd-ib{width:44px;height:44px}',
    '.gqd-pc .big{width:56px;height:56px;background:var(--accent);border-color:var(--accent);color:#fff}',
    'html.dark .gqd-pc .big{color:#1a1408}',
    '.gqd-spd{min-width:52px;height:38px;border-radius:99px;border:1px solid var(--line-strong);background:transparent;color:var(--ink);font-size:13px;font-weight:700;cursor:pointer}',
    /* share */
    '.gqd-si{position:fixed;inset:0;z-index:95;background:rgba(8,12,28,.72);display:flex;align-items:center;justify-content:center;padding:14px}',
    '.gqd-sib{background:var(--bg-soft);color:var(--ink);border-radius:20px;box-shadow:var(--shadow-lg);padding:14px;width:min(440px,100%);max-height:96vh;overflow:auto;text-align:center}',
    '.gqd-sib img{width:100%;max-height:60vh;object-fit:contain;border-radius:12px;display:block;margin:0 auto 12px;background:#0e1a3f}',
    '.gqd-sir{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.gqd-sir button{border-radius:14px;padding:12px 10px;font-size:14px;font-weight:600;cursor:pointer;border:1px solid var(--line-strong);background:var(--card);color:var(--ink)}',
    '.gqd-sir .pri{background:var(--accent);border-color:var(--accent);color:#fff}',
    'html.dark .gqd-sir .pri{color:#1a1408}',
    '.gqd-toast{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:99;background:var(--ink);color:var(--bg);padding:9px 18px;border-radius:99px;font-size:13.5px;box-shadow:var(--shadow-lg)}',
    /* featured entry in My collections */
    '.qpr-feat{display:flex;align-items:center;gap:14px;width:100%;text-align:left;margin:2px 0 14px;padding:16px;border-radius:18px;border:1px solid var(--line-strong);background:linear-gradient(135deg,var(--emerald-soft),var(--card));color:var(--ink);cursor:pointer;box-shadow:var(--shadow)}',
    '.qpr-feat .qpr-fi{width:48px;height:48px;flex:none;border-radius:14px;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-family:UthmanicHafs,"Scheherazade New",serif;font-size:16px}',
    'html.dark .qpr-feat .qpr-fi{color:#1a1408}',
    '.qpr-feat b{display:block;font-size:16px;font-family:var(--cl-serif-en),Georgia,serif}',
    '.qpr-feat small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px;line-height:1.4}',
    '.gqd-show{margin-left:auto;padding:0 10px 0 13px}',
    '.gqd-mb{position:fixed;inset:0;z-index:119;background:transparent}',
    '.gqd-panel{z-index:120}',
    '.gqd-panel .gqd-dis{opacity:.5;cursor:default}',
    '.gqd-fs{padding:8px 14px 6px}',
    '.gqd-fs-h{display:flex;justify-content:space-between;font-size:14px;color:var(--ink);margin-bottom:2px}',
    '.gqd-fs-h b{color:var(--accent);font-size:13px}',
    '.gqd-fs-l{display:flex;align-items:center;gap:10px}',
    '.gqd-fs-l input{flex:1;accent-color:var(--accent);height:30px}',
    '.gqd-fs-a{color:var(--muted);font-size:13px;line-height:1;width:18px;text-align:center}',
    '.gqd-fs-a.big{font-size:21px}',
    '.gqd-fs-a.ar{font-family:UthmanicHafs,"Scheherazade New",serif;font-size:17px}',
    '.gqd-fs-a.ar.big{font-size:27px}',
    '.gqd-rs{display:block;margin:6px 14px 2px auto;border:1px solid var(--line-strong);background:transparent;color:var(--ink-soft);border-radius:99px;padding:6px 14px;font-size:12.5px;cursor:pointer}',
    '.gqd-rem{font-size:12px;color:var(--muted);padding:10px 14px 12px;border-top:1px solid var(--line);margin-top:8px}',
    /* classic touches */
    '.gqd-hero{border:1px solid var(--line-strong);box-shadow:var(--shadow-lg),inset 0 0 0 6px var(--card),inset 0 0 0 7px color-mix(in srgb,var(--gold) 45%,transparent)}',
    '.gqd-h1{letter-spacing:.3px}',
    '.gqd-card{border-radius:18px}',
    '.gqd-no{font-family:var(--cl-serif-en),Georgia,serif;background:transparent;border:1px solid var(--gold);color:var(--accent)}',
    '.gqd-ref{font-family:var(--cl-serif-en),Georgia,serif;font-size:13.5px}',
    '@media (min-width:768px){.gqd-wrap{padding-left:20px;padding-right:20px}}'
  ].join('\n');
  var st = el('style'); st.id = 'gqd-css'; st.textContent = css; D.head.appendChild(st);

  /* ---------- content builders ---------- */
  function arabicInto(box, it) {
    it.ar.forEach(function (t, k) {
      box.appendChild(D.createTextNode(t + ' '));
      box.appendChild(el('span', 'gqd-an', arNum(it.refs[k].split(':')[1])));
      box.appendChild(D.createTextNode(' '));
    });
  }
  function linesInto(p, it, arr) {
    var multi = it.refs.length > 1;
    arr.forEach(function (t, k) {
      if (multi) p.appendChild(el('span', 'gqd-vn', it.refs[k].split(':')[1]));
      p.appendChild(D.createTextNode(clean(t) + (k < arr.length - 1 ? ' ' : '')));
    });
  }
  function trArr(it, c) { return c === 'ta' ? it.ta : it.en; }
  function tlArr(it, c) { return c === 'ta' ? it.tlta : it.tlen; }
  function plainText(it) {
    var v = view(), parts = [];
    parts.push(it.ar.join(' '));
    tlList(v).forEach(function (c) { parts.push(tlArr(it, c).map(clean).join(' ')); });
    v.tr.forEach(function (c) { parts.push(trArr(it, c).map(clean).join(' ')); });
    parts.push('— Quran ' + refLabel(it));
    parts.push(location.origin + '/quran/#prayers');
    return parts.join('\n\n');
  }
  function copyText(t) {
    var ok = function () { toast(S.copied); };
    var fb = function () { var ta = el('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; D.body.appendChild(ta); ta.select(); try { D.execCommand('copy'); ok(); } catch (e) {} D.body.removeChild(ta); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
  }

  /* ================= PLAYER ================= */
  var P = { list: [], idx: -1, step: 0, steps: [], playing: false, single: false, rate: 1, audio: null, tts: null, segs: {} };
  var RATES = [0.75, 1, 1.25];
  function vcount() { try { return VERSE_COUNTS; } catch (e) { return null; } }
  function pad3(n) { return ('00' + n).slice(-3); }
  function globalNo(s, a) { var c = vcount(); if (!c) return 0; var n = 0; for (var i = 1; i < s; i++) n += c[i - 1]; if (s > 9) n += 2; return n + a; }
  function segFor(k) {
    if (P.segs[k] !== undefined) return Promise.resolve(P.segs[k]);
    return fetch('https://api.quran.com/api/v4/verses/by_key/' + k + '?audio=7').then(function (r) { return r.json(); }).then(function (j) {
      P.segs[k] = (j.verse && j.verse.audio && j.verse.audio.segments) || null; return P.segs[k];
    }).catch(function () { P.segs[k] = null; return null; });
  }
  function bounds(segs, lo, hi) {
    if (!segs || !segs.length) return null;
    var a0 = null, b0 = null;
    segs.forEach(function (s) { var n = s.length, pos = s[n - 3]; if (pos === lo && a0 == null) a0 = s[n - 2]; if (pos === hi) b0 = s[n - 1]; });
    if (a0 == null) return null;
    return [a0 / 1000, b0 == null ? null : b0 / 1000];
  }
  function stopMedia() {
    P.cur = null; P.ttsDone = null; P.ttsPaused = false;
    if (P.audio) { try { P.audio.onended = null; P.audio.ontimeupdate = null; P.audio.onerror = null; P.audio.pause(); } catch (e) {} P.audio = null; }
    if (P.tts) { try { P.tts.stop(); } catch (e) {} }
    if (W.speechSynthesis) try { W.speechSynthesis.cancel(); } catch (e) {}
  }
  function buildSteps(it) {
    var v = view(), s = [];
    if (v.ar) it.refs.forEach(function (r, k) { s.push({ k: 'ar', r: r, t: it.t ? it.t[k] : 0 }); });
    v.tr.forEach(function (c) { s.push({ k: c }); });
    if (!s.length) s.push({ k: 'ar', r: it.refs[0], t: 0 });
    return s;
  }
  function playAr(stp, done) {
    var sa = stp.r.split(':'), s = +sa[0], a = +sa[1];
    var urls = ['https://verses.quran.com/Alafasy/mp3/' + pad3(s) + pad3(a) + '.mp3'];
    var g = globalNo(s, a); if (g) urls.push('https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + g + '.mp3');
    var cur0 = P.cur;
    var run = function (b) {
      var tryUrl = function (ui) {
        if (ui >= urls.length) { done(); return; }
        var au = new Audio(urls[ui]); P.audio = au; au.playbackRate = P.rate; au.preservesPitch = true;
        au.onerror = function () { if (P.audio === au) tryUrl(ui + 1); };
        au.onloadedmetadata = function () { if (b && b[0] && ui === 0) { try { au.currentTime = Math.max(0, b[0] - 0.05); } catch (e) {} } };
        au.ontimeupdate = function () { if (b && b[1] && ui === 0 && au.currentTime >= b[1] + 0.15) { au.ontimeupdate = null; au.pause(); if (P.audio === au) done(); } };
        au.onended = function () { if (P.audio === au) done(); };
        var pr = au.play();
        if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === 'NotAllowedError') { P.playing = false; ui_(); } else if (P.audio === au) tryUrl(ui + 1); });
      };
      tryUrl(0);
    };
    if (stp.t) segFor(stp.r).then(function (sg) { if (P.cur !== cur0) return; run(bounds(sg, stp.t[0], stp.t[1])); });
    else run(null);
  }
  function speak(text, code, done) {
    if (W.GodAloneTTS) {
      try {
        if (!P.tts) P.tts = new W.GodAloneTTS({ endpoint: '/tts/tts.php', scrollIntoView: false, prefetchNext: false, onEnd: function () { var f = P.ttsDone; P.ttsDone = null; if (f) f(); } });
        var tok = P.cur;
        P.ttsDone = function () { if (P.cur === tok) done(); };
        P.ttsPaused = false;
        try { if (P.tts.setRate) P.tts.setRate(0.9 * P.rate); } catch (e) {}
        P.tts.play([{ text: text, lang: code }], 0);
        return;
      } catch (e) {}
    }
    if (W.speechSynthesis) {
      var u = new SpeechSynthesisUtterance(text); u.lang = code === 'ta' ? 'ta-IN' : 'en-US'; u.rate = 0.9 * P.rate;
      var tk = P.cur; u.onend = function () { if (P.cur === tk) done(); };
      W.speechSynthesis.speak(u); return;
    }
    done();
  }
  function runStep() {
    if (!P.playing) return;
    var it = P.list[P.idx]; if (!it) { stop(); return; }
    P.cur = {}; var tok = P.cur;
    var stp = P.steps[P.step];
    ui_();
    if (!stp) { advance(); return; }
    var nextStep = function () { if (P.cur !== tok) return; P.step++; if (P.step >= P.steps.length) advance(); else runStep(); };
    if (stp.k === 'ar') playAr(stp, nextStep);
    else speak(trArr(it, stp.k).map(clean).join(' '), stp.k, nextStep);
  }
  function advance() {
    if (P.single || P.idx + 1 >= P.list.length) { stop(); return; }
    go(P.idx + 1);
  }
  function go(i) {
    stopMedia();
    P.idx = Math.max(0, Math.min(P.list.length - 1, i));
    P.steps = buildSteps(P.list[P.idx]); P.step = 0;
    if (P.playing) runStep(); else ui_();
    focusNow();
  }
  function start(list, i, single) { P.list = list; P.single = !!single; P.playing = true; ensureBar(); go(i); }
  function toggle() {
    if (!P.list.length) return;
    var stp = P.steps[P.step];
    if (P.playing) {
      P.playing = false;
      if (P.audio) try { P.audio.pause(); } catch (e) {}
      if (stp && stp.k !== 'ar') {
        if (P.tts && P.tts.pause) { try { P.tts.pause(); P.ttsPaused = true; } catch (e) {} }
        if (W.speechSynthesis) try { W.speechSynthesis.pause(); } catch (e) {}
      }
      ui_();
    } else {
      P.playing = true;
      if (stp && stp.k === 'ar' && P.audio) { P.audio.play().catch(function () {}); ui_(); }
      else if (stp && stp.k !== 'ar' && P.tts && P.tts.resume && P.ttsPaused && P.ttsDone) { P.ttsPaused = false; try { P.tts.resume(); } catch (e) {} ui_(); }
      else if (stp && stp.k !== 'ar' && W.speechSynthesis && W.speechSynthesis.paused) { W.speechSynthesis.resume(); ui_(); }
      else runStep();
    }
  }
  function stop() {
    P.playing = false; P.cur = null; stopMedia();
    P.idx = -1; P.list = [];
    var b = D.querySelector('.gqd-pl'); if (b) b.parentNode.removeChild(b);
    ui_();
    try { if (navigator.mediaSession) { navigator.mediaSession.playbackState = 'none'; ['play', 'pause', 'previoustrack', 'nexttrack', 'stop'].forEach(function (x) { try { navigator.mediaSession.setActionHandler(x, null); } catch (e2) {} }); } } catch (e) {}
  }
  function ensureBar() {
    if (D.querySelector('.gqd-pl')) return;
    var bar = el('div', 'gqd-pl'); bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', S.recite);
    var info = el('div', 'gqd-pi'); info.appendChild(el('b', 'r')); info.appendChild(el('span', 'p')); info.appendChild(el('span', 'l'));
    var pb = el('div', 'gqd-pb'); pb.appendChild(el('i'));
    var c = el('div', 'gqd-pc');
    var spd = el('button', 'gqd-spd', P.rate + '×'); spd.type = 'button';
    spd.addEventListener('click', function () { var i = RATES.indexOf(P.rate); P.rate = RATES[(i + 1) % RATES.length]; if (P.audio) P.audio.playbackRate = P.rate; if (P.tts && P.tts.setRate) try { P.tts.setRate(0.9 * P.rate); } catch (e) {} spd.textContent = P.rate + '×'; });
    var pv = btn('gqd-ib', I.prev, S.prev); pv.addEventListener('click', function () { P.single = false; if (P.step > 0) go(P.idx); else go(P.idx - 1); });
    var pp = btn('gqd-ib big pp', I.pause, S.pause); pp.addEventListener('click', toggle);
    var nx = btn('gqd-ib', I.next, S.next); nx.addEventListener('click', function () { P.single = false; go(P.idx + 1); });
    var sp = btn('gqd-ib', I.stop, S.stop); sp.addEventListener('click', stop);
    [spd, pv, pp, nx, sp].forEach(function (b) { c.appendChild(b); });
    bar.appendChild(info); bar.appendChild(pb); bar.appendChild(c);
    D.body.appendChild(bar);
    try { if (W.__qp && W.__qp.cur) W.__qp.stop(); } catch (e) {}
    try {
      if (navigator.mediaSession) {
        navigator.mediaSession.setActionHandler('play', function () { if (!P.playing) toggle(); });
        navigator.mediaSession.setActionHandler('pause', function () { if (P.playing) toggle(); });
        navigator.mediaSession.setActionHandler('previoustrack', function () { go(P.idx - 1); });
        navigator.mediaSession.setActionHandler('nexttrack', function () { P.single = false; go(P.idx + 1); });
        navigator.mediaSession.setActionHandler('stop', stop);
      }
    } catch (e) {}
  }
  var LN = { ar: 'العربية', en: 'English', ta: 'தமிழ்' };
  function ui_() {
    var it = P.list[P.idx], bar = D.querySelector('.gqd-pl');
    if (bar && it) {
      bar.querySelector('.r').textContent = refLabel(it);
      bar.querySelector('.p').textContent = P.single ? '' : (P.idx + 1) + ' / ' + P.list.length;
      var stp = P.steps[P.step]; bar.querySelector('.l').textContent = stp ? LN[stp.k] || '' : '';
      var frac = P.step / Math.max(1, P.steps.length);
      bar.querySelector('.gqd-pb i').style.width = (P.single ? frac : (P.idx + frac) / P.list.length) * 100 + '%';
      var pp = bar.querySelector('.pp'); pp.innerHTML = P.playing ? I.pause : I.play; pp.setAttribute('aria-label', P.playing ? S.pause : S.recite);
      try {
        if (navigator.mediaSession && W.MediaMetadata) {
          navigator.mediaSession.metadata = new MediaMetadata({ title: S.title + ' · ' + refLabel(it), artist: suraName(+it.refs[0].split(':')[0]), album: location.hostname });
          navigator.mediaSession.playbackState = P.playing ? 'playing' : 'paused';
        }
      } catch (e) {}
    }
    [].forEach.call(D.querySelectorAll('.gqd-card'), function (n) {
      var on = it && +n.getAttribute('data-i') === it.i;
      n.classList.toggle('now', !!on);
      var b = n.querySelector('.gqd-rc'); if (b) { var act = on && P.playing; b.classList.toggle('on', act); b.innerHTML = (act ? I.pause : I.voice) + '<span>' + (act ? S.pause : S.recite) + '</span>'; }
    });
    var big = D.querySelector('.gqd-big');
    if (big) { var all = P.list.length && !P.single && P.playing; big.innerHTML = (all ? I.pause : I.play) + '<span>' + (all ? S.pause : S.playAll) + '</span>'; }
  }
  function focusNow() {
    var it = P.list[P.idx]; if (!it) return;
    var n = D.querySelector('.gqd-card[data-i="' + it.i + '"]');
    if (n && !P.single) try { n.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }

  /* ================= SHARE IMAGE ================= */
  var SITE_NAME = SITE === 'ta' ? 'kadavulmattum.org' : SITE === 'hi' ? 'ekkhuda.org' : 'www.GodAlone.in';
  var FONT = { en: 'Literata, Georgia, serif', ta: "'Noto Sans Tamil', sans-serif" };
  function wrap(ctx, text, maxW) {
    var words = text.split(' '), lines = [], line = '';
    for (var i = 0; i < words.length; i++) { var t = line ? line + ' ' + words[i] : words[i]; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = words[i]; } else line = t; }
    if (line) lines.push(line); return lines;
  }
  function star(ctx, x, y, r, stroke) { ctx.save(); ctx.translate(x, y); for (var k = 0; k < 2; k++) { ctx.save(); ctx.rotate(k * Math.PI / 4); ctx.beginPath(); ctx.rect(-r * .7, -r * .7, r * 1.4, r * 1.4); ctx.strokeStyle = stroke; ctx.stroke(); ctx.restore(); } ctx.restore(); }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawCard(it) {
    var v = view(), Wd = 1080, H = 1350, maxW = Wd - 210, aSize = 60, tSize = 36;
    var parts = [];
    parts.push({ k: 'ar', text: it.ar.join(' ') });
    tlList(v).forEach(function (c) { parts.push({ k: 'tl', lang: c, text: tlArr(it, c).map(clean).join(' ') }); });
    v.tr.forEach(function (c) { parts.push({ k: 'tr', lang: c, text: trArr(it, c).map(clean).join(' ') }); });
    var c = D.createElement('canvas'), ctx = c.getContext('2d');
    function measure() {
      var h = 0, out = [];
      parts.forEach(function (p, n) {
        var sz, font, lh;
        if (p.k === 'ar') { sz = aSize; font = sz + "px UthmanicHafs, 'Scheherazade New', serif"; lh = sz * 1.75; ctx.direction = 'rtl'; }
        else { sz = p.k === 'tl' ? tSize * .86 : (p.lang === 'ta' ? tSize * .9 : tSize); font = (p.k === 'tl' && p.lang === 'en' ? 'italic ' : '') + sz + 'px ' + FONT[p.lang]; lh = sz * 1.5; ctx.direction = 'ltr'; }
        ctx.font = font; var ls = wrap(ctx, p.text, maxW);
        if (n) h += 46;
        out.push({ p: p, font: font, lh: lh, lines: ls }); h += ls.length * lh;
      });
      ctx.direction = 'ltr';
      return { h: h, b: out };
    }
    var lay = measure();
    var room = function () { return H - 250 - 230; };
    while (lay.h > room() && H < 1920) H = Math.min(1920, H + 100);
    while (lay.h > room() && aSize > 26) { aSize *= .93; tSize = Math.max(18, tSize * .93); lay = measure(); }
    c.width = Wd; c.height = H;
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1a3f'); g.addColorStop(.55, '#14275c'); g.addColorStop(1, '#0a1430');
    ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, H);
    var rg = ctx.createRadialGradient(Wd / 2, 110, 20, Wd / 2, 110, 700); rg.addColorStop(0, 'rgba(212,175,55,.2)'); rg.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, Wd, H);
    ctx.lineWidth = 1.2; for (var yy = 60; yy < H; yy += 120) for (var xx = 60; xx < Wd; xx += 120) star(ctx, xx, yy, 16, 'rgba(212,175,55,.07)');
    var gold = '#d9b54a';
    ctx.strokeStyle = gold; ctx.lineWidth = 3; rrect(ctx, 36, 36, Wd - 72, H - 72, 26); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.globalAlpha = .7; rrect(ctx, 50, 50, Wd - 100, H - 100, 20); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.lineWidth = 2.4; star(ctx, Wd / 2, 116, 22, gold);
    ctx.textAlign = 'center';
    ctx.fillStyle = gold; ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText("QUR'ANIC PRAYER", Wd / 2, 190);
    var y = 250 + Math.max(0, (H - 250 - 230 - lay.h) / 2);
    lay.b.forEach(function (bl, n) {
      if (n) { y += 18; ctx.strokeStyle = 'rgba(217,181,74,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(Wd / 2 - 50, y); ctx.lineTo(Wd / 2 + 50, y); ctx.stroke(); y += 28; }
      ctx.direction = bl.p.k === 'ar' ? 'rtl' : 'ltr';
      ctx.font = bl.font;
      ctx.fillStyle = bl.p.k === 'ar' ? '#f6e7b5' : bl.p.k === 'tl' ? 'rgba(217,181,74,.95)' : 'rgba(240,243,250,.94)';
      bl.lines.forEach(function (l) { ctx.fillText(l, Wd / 2, y + bl.lh * .74); y += bl.lh; });
    });
    ctx.direction = 'ltr';
    ctx.fillStyle = gold; ctx.font = '700 30px Inter, sans-serif'; ctx.fillText('Quran ' + refLabel(it), Wd / 2, H - 168);
    ctx.fillStyle = 'rgba(230,235,247,.75)'; ctx.font = '500 26px Inter, sans-serif'; ctx.fillText('Quran — The Final Scripture', Wd / 2, H - 120);
    ctx.fillStyle = gold; ctx.font = '700 32px Inter, sans-serif'; ctx.fillText(SITE_NAME, Wd / 2, H - 78);
    return c;
  }
  function shareSheet(it) {
    var old = D.querySelector('.gqd-si'); if (old) old.parentNode.removeChild(old);
    var wrapEl = el('div', 'gqd-si fixed inset-0'); wrapEl.setAttribute('role', 'dialog');
    var box = el('div', 'gqd-sib'); box.appendChild(el('div', '', S.preparing)); wrapEl.appendChild(box);
    D.body.appendChild(wrapEl);
    var closeS = function () { if (wrapEl.parentNode) wrapEl.parentNode.removeChild(wrapEl); };
    wrapEl.addEventListener('click', function (e) { if (e.target === wrapEl) closeS(); });
    var fonts = ['60px UthmanicHafs', '36px Inter', '700 30px Inter', "36px 'Noto Sans Tamil'", '36px Literata', 'italic 36px Literata'].map(function (f) { return D.fonts ? D.fonts.load(f, 'اللهabcஅ').catch(function () {}) : null; });
    Promise.all(fonts).then(function () {
      drawCard(it).toBlob(function (blob) {
        if (!wrapEl.parentNode) return;
        var name = 'quran-prayer-' + refLabel(it).replace(/[:–]/g, '-') + '.png', file = new File([blob], name, { type: 'image/png' }), url = URL.createObjectURL(blob);
        var canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
        box.textContent = '';
        var img = el('img'); img.alt = 'Quran ' + refLabel(it); img.src = url; box.appendChild(img);
        var row = el('div', 'gqd-sir'); box.appendChild(row);
        var mk = function (label, cls, fn) { var b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); row.appendChild(b); };
        if (canFiles) mk(S.shareImg, 'pri', function () { navigator.share({ files: [file], title: 'Quran ' + refLabel(it) }).catch(function () {}); });
        mk(S.saveImg, canFiles ? '' : 'pri', function () { var a = el('a'); a.href = url; a.download = name; D.body.appendChild(a); a.click(); a.remove(); });
        mk(S.shareTxt, '', function () { var t = plainText(it); if (navigator.share) navigator.share({ text: t }).catch(function () {}); else copyText(t); });
        mk(S.close, '', closeS);
      }, 'image/png');
    });
  }

  /* ================= SHOW PANEL (same look as the app's "Show" menu) ================= */
  function trCount(v) { return v.tr.length; }
  function showPanel(anchor, rerender) {
    var old = D.querySelector('.gqd-mb'); if (old) { old.parentNode.removeChild(old); anchor.classList.remove('on'); return; }
    var v = view();
    var mb = el('div', 'gqd-mb fixed inset-0');
    var hid = btn('qpr-x', '', S.close); hid.style.display = 'none'; mb.appendChild(hid);
    var pn = el('div', 'ga-show-panel gqd-panel'); pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', S.show);
    var closeP = function () { if (mb.parentNode) mb.parentNode.removeChild(mb); anchor.classList.remove('on'); D.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') closeP(); };
    D.addEventListener('keydown', esc);
    hid.addEventListener('click', closeP);
    mb.addEventListener('click', function (e) { if (e.target === mb) closeP(); });
    var save = function () { lss('quranDuaView', v); rerender(); var n = anchor.querySelector('.ga-show-n'); if (n) n.textContent = trCount(v); };
    function sw(title, sub, get, set, disabled) {
      var b = el('button', 'ga-row' + (disabled ? ' gqd-dis' : '')); b.type = 'button'; b.setAttribute('role', 'switch');
      var t = el('span'); t.appendChild(el('b', '', title)); if (sub) t.appendChild(el('small', '', sub)); b.appendChild(t);
      var k = el('span', 'ga-sw'); k.appendChild(el('span', 'ga-knob')); b.appendChild(k);
      var paint = function () { var on = !disabled && get(); b.setAttribute('aria-checked', on ? 'true' : 'false'); k.classList.toggle('on', on); };
      paint();
      if (disabled) b.disabled = true;
      else b.addEventListener('click', function () { set(!get()); paint(); save(); });
      pn.appendChild(b); return paint;
    }
    pn.appendChild(el('div', 'ga-sec', S.withEach));
    sw(S.arabic, '', function () { return v.ar; }, function (x) { v.ar = x; });
    sw(S.tlEn, S.tlEnSub, function () { return v.tlen; }, function (x) { v.tlen = x; });
    sw(S.tlTa, S.tlTaSub, function () { return v.tlta; }, function (x) { v.tlta = x; });
    pn.appendChild(el('div', 'ga-sec', S.translations));
    var tr = function (c) { return { get: function () { return v.tr.indexOf(c) > -1; }, set: function (x) { var i = v.tr.indexOf(c); if (x && i < 0) { v.tr.push(c); v.tr.sort(); } if (!x && i > -1) v.tr.splice(i, 1); } }; };
    var te = tr('en'), tt = tr('ta');
    sw('English', '', te.get, te.set);
    sw('தமிழ் · Tamil', '', tt.get, tt.set);
    sw('हिन्दी · Hindi', S.soon, function () { return false; }, function () {}, true);
    pn.appendChild(el('div', 'ga-sec', S.size));
    function slider(label, key, lo, hi, sample, cls) {
      var row = el('div', 'gqd-fs');
      var top = el('div', 'gqd-fs-h'); top.appendChild(el('span', '', label)); var val = el('b', '', v[key]); top.appendChild(val); row.appendChild(top);
      var line = el('div', 'gqd-fs-l');
      line.appendChild(el('span', 'gqd-fs-a ' + cls, sample));
      var r = el('input'); r.type = 'range'; r.min = lo; r.max = hi; r.step = 1; r.value = v[key]; r.setAttribute('aria-label', label + ' ' + S.size);
      r.addEventListener('input', function () { v[key] = +r.value; val.textContent = r.value; lss('quranDuaView', v); var pg = D.querySelector('.gqd'); applySize(pg); });
      line.appendChild(r);
      var big = el('span', 'gqd-fs-a big ' + cls, sample); line.appendChild(big);
      row.appendChild(line); pn.appendChild(row);
      return function () { r.value = v[key]; val.textContent = v[key]; };
    }
    var s1 = slider(S.sizeAr, 'fa', 20, 48, 'ب', 'ar');
    var s2 = slider(S.sizeTr, 'ft', 12, 26, 'அ', 'tr');
    var rs = el('button', 'gqd-rs', S.reset); rs.type = 'button';
    rs.addEventListener('click', function () { v.fa = 28; v.ft = 16; lss('quranDuaView', v); applySize(D.querySelector('.gqd')); s1(); s2(); });
    pn.appendChild(rs);
    pn.appendChild(el('div', 'gqd-rem', S.remembered));
    mb.appendChild(pn); D.body.appendChild(mb);
    anchor.classList.add('on');
    var r = anchor.getBoundingClientRect(), w = Math.min(340, W.innerWidth - 16);
    pn.style.top = Math.round(r.bottom + 8) + 'px';
    pn.style.left = Math.round(Math.max(8, Math.min(r.right - w, W.innerWidth - w - 8))) + 'px';
  }

  /* ================= PAGE ================= */
  var page = null, ITEMS = null;
  function closePage() {
    stop();
    [].forEach.call(D.querySelectorAll('.gqd-si,.gqd-sh,.gqd-mb'), function (n) { n.parentNode.removeChild(n); });
    if (!page) return;
    var p = page; page = null; p.classList.remove('on');
    D.documentElement.style.overflow = '';
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 240);
  }
  function goVerse(s, a) {
    closePage();
    setTimeout(function () {
      var q = W.__qp;
      if (q && typeof q.go === 'function') { try { q.go(s, a); return; } catch (e) {} }
      location.hash = '#/' + s + '/' + a; location.reload();
    }, 280);
  }
  function card(it, v) {
    var cd = el('article', 'gqd-card'); cd.setAttribute('data-i', it.i);
    var hd = el('div', 'gqd-hd');
    hd.appendChild(el('span', 'gqd-no', String(it.i + 1)));
    var rf = el('span', 'gqd-ref'); rf.appendChild(el('b', '', refLabel(it)));
    var sn = suraName(+it.refs[0].split(':')[0]); if (sn) rf.appendChild(D.createTextNode(sn));
    hd.appendChild(rf); cd.appendChild(hd);
    if (v.ar) { var ar = el('div', 'gqd-ar'); ar.dir = 'rtl'; ar.lang = 'ar'; arabicInto(ar, it); cd.appendChild(ar); }
    tlList(v).forEach(function (c) { var tl = el('p', 'gqd-tl ' + c + (c === 'ta' ? ' font-tamil' : '')); linesInto(tl, it, tlArr(it, c)); cd.appendChild(tl); });
    if ((v.ar || v.tlen || v.tlta) && v.tr.length) { var sp = el('div', 'gqd-sep'); sp.innerHTML = '<i></i><b></b><i></i>'; cd.appendChild(sp); }
    v.tr.forEach(function (c) { var p = el('p', 'gqd-tr ' + c + (c === 'ta' ? ' font-tamil' : '')); if (c === 'ta') p.lang = 'ta'; linesInto(p, it, trArr(it, c)); cd.appendChild(p); });
    var act = el('div', 'gqd-act');
    var rc = btn('gqd-a gqd-rc', I.voice + '<span>' + S.recite + '</span>', S.recite);
    rc.addEventListener('click', function () { if (P.list[P.idx] && P.list[P.idx].i === it.i) { toggle(); return; } start(ITEMS, it.i, true); });
    var sh = btn('gqd-a', I.share + '<span>' + S.share + '</span>', S.share); sh.addEventListener('click', function () { shareSheet(it); });
    var cp = btn('gqd-a', I.copy + '<span>' + S.copy + '</span>', S.copy); cp.addEventListener('click', function () { copyText(plainText(it)); });
    var sa = it.refs[0].split(':');
    var op = btn('gqd-a', I.book + '<span>' + S.open + '</span>', S.openFull); op.addEventListener('click', function () { goVerse(+sa[0], +sa[1]); });
    [rc, sh, cp, op].forEach(function (x) { act.appendChild(x); });
    cd.appendChild(act);
    return cd;
  }

  function open() {
    if (page) return;
    var xp = D.querySelector('.xs-back .xs-x'); if (xp) xp.click();
    page = el('div', 'gqd fixed inset-0'); page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true');
    var top = el('div', 'gqd-top');
    var x = btn('gqd-ib qpr-x', I.back, S.close); x.addEventListener('click', closePage);
    top.appendChild(x); top.appendChild(el('div', 'gqd-tt', S.title));
    var vb = btn('ga-show-btn gqd-show', '<span>' + S.show + '</span><span class="ga-show-n">' + trCount(view()) + '</span>' + I.chev, S.show); top.appendChild(vb);
    page.appendChild(top);
    var wrap_ = el('div', 'gqd-wrap'); page.appendChild(wrap_);
    var hero = el('div', 'gqd-hero');
    var bis = el('p', 'gqd-bis', 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'); bis.dir = 'rtl'; bis.lang = 'ar'; hero.appendChild(bis);
    hero.appendChild(el('h1', 'gqd-h1', S.title));
    var sub = el('p', 'gqd-sub', S.sub); hero.appendChild(sub);
    var big = btn('gqd-big', I.play + '<span>' + S.playAll + '</span>', S.playAll); hero.appendChild(big);
    wrap_.appendChild(hero);
    if (SITE === 'hi') wrap_.appendChild(el('div', 'gqd-note', S.hiNote));
    var list = el('div', 'gqd-list'); wrap_.appendChild(list);
    list.appendChild(el('p', 'gqd-end', S.loading));
    var end = el('div', 'gqd-end'); end.appendChild(el('span', '', 'رَّبِّ زِدْنِى عِلْمًا')); end.appendChild(D.createTextNode('20:114')); wrap_.appendChild(end);
    applySize(page);
    D.body.appendChild(page);
    D.documentElement.style.overflow = 'hidden';
    setTimeout(function () { if (page) page.classList.add('on'); }, 20);

    var render = function () {
      if (!ITEMS) return;
      var v = view(); list.textContent = '';
      ITEMS.forEach(function (it) { list.appendChild(card(it, v)); });
      ui_();
    };
    vb.addEventListener('click', function () { showPanel(vb, render); });
    big.addEventListener('click', function () {
      if (!ITEMS) return;
      if (P.list.length && !P.single) { toggle(); return; }
      start(ITEMS, 0, false);
    });
    data().then(function (items) {
      ITEMS = items; if (!page) return;
      sub.textContent = items.length + ' ' + S.prayers + ' · ' + S.sub.split('—').pop().trim();
      render();
    }).catch(function () { list.textContent = ''; list.appendChild(el('p', 'gqd-end', S.offline)); });
  }
  W.openQuranicPrayers = open;

  /* ---------- featured card inside "My collections" ---------- */
  function addCard() {
    var bodies = D.querySelectorAll('.xs-back .xs-body');
    for (var i = 0; i < bodies.length; i++) {
      var b = bodies[i];
      if (b.querySelector('.qpr-feat')) continue;
      var th = b.querySelector(':scope > .xs-th');
      if (!th || !/^(Topics|தலைப்புகள்|विषय)$/.test(th.textContent.trim())) continue;
      var f = el('button', 'qpr-feat'); f.type = 'button';
      f.appendChild(el('span', 'qpr-fi', 'رَبَّنَا'));
      var tx = el('span'); tx.style.flex = '1';
      tx.appendChild(el('b', '', S.title)); tx.appendChild(el('small', '', S.cardSub));
      f.appendChild(tx);
      f.insertAdjacentHTML('beforeend', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--muted)"><path d="M9 18l6-6-6-6"/></svg>');
      f.addEventListener('click', open);
      b.insertBefore(f, b.firstChild);
    }
  }
  new MutationObserver(addCard).observe(D.body, { childList: true, subtree: true });

  function hashCheck() { if (/^#prayers$/i.test(location.hash)) { history.replaceState(null, '', location.pathname + location.search); setTimeout(open, 600); } }
  W.addEventListener('hashchange', hashCheck);
  hashCheck();
})();
