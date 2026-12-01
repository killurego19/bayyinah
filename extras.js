/* GodAlone Quran extras (24 Nov 2026)
   - Side menu: Daily verse, My collections, Send feedback
   - Daily verse notification (web push, see daily-verse.php and sw.js)
   - "Continue from 2:142?" when reopening a chapter
   - Settings: automatic night mode after sunset (day after sunrise)
   - Verse collections (from the Bookmark button)
   Uses only theme variables. Language of these labels follows the site. */
(function () {
  'use strict';
  var HOST = location.hostname;
  var L = /kadavulmattum/.test(HOST) ? 'ta' : /ekkhuda/.test(HOST) ? 'hi' : 'en';
  var S = {
    en: {
      dv: 'Daily verse', col: 'My collections', fb: 'Send feedback', close: 'Close',
      fbTitle: 'Send feedback', fbIntro: 'Tell us what you like, what is difficult, or any mistake you found. Every message is read.',
      fbMsg: 'Your message', fbName: 'Your name (optional)', fbContact: 'Email or phone (optional, if you want a reply)',
      send: 'Send', sending: 'Sending…', fbThanks: 'JazakAllahu khairan! Your message has reached us.', fbErr: 'Could not send. Please check the internet and try again.', fbLater: 'Please try again a little later.',
      dvTitle: 'Daily verse', dvIntro: 'God willing, you will receive a verse 5 times a day — 7 am, 11 am, 3 pm, 7 pm and 10 pm — as a gentle reminder.',
      dvTime: 'Time', dvLang: 'Language', dvOn: 'Turn on', dvSave: 'Save', dvOff: 'Turn off', dvTest: 'Send a test now',
      dvIsOn: 'On — 7 am, 11 am, 3 pm, 7 pm and 10 pm', dvIsOff: 'Off', dvDenied: 'Notifications are blocked for this app. Please allow them in the phone settings, then try again.',
      dvNo: 'This browser cannot show notifications. Please use the app from Google Play or Chrome.', dvTestSent: 'Test sent. It should appear in a few seconds.', dvWorking: 'Please wait…',
      cont: 'Continue from', go: 'Continue',
      night: 'Night after sunset', nightNote: 'Switches to Night at Maghrib and back to Day at sunrise.',
      addTo: 'Add to a collection', added: 'Added to', newCol: 'New collection', name: 'Name', create: 'Create',
      colEmpty: 'No collections yet. Tap the Bookmark icon on any verse, then "Add to a collection".',
      verses: 'verses', share: 'Share', del: 'Delete collection', rename: 'Rename', remove: 'Remove', back: 'Back', copied: 'Link copied',
      saveCol: 'Save this shared collection?', save: 'Save', delConfirm: 'Tap again to delete'
    },
    ta: {
      dv: 'தினசரி வசனம்', col: 'என் தொகுப்புகள்', fb: 'கருத்து அனுப்ப', close: 'மூடு',
      fbTitle: 'கருத்து அனுப்ப', fbIntro: 'உங்களுக்குப் பிடித்தது, சிரமமானது அல்லது நீங்கள் கண்ட பிழை எதுவாயினும் எழுதுங்கள். ஒவ்வொரு செய்தியும் படிக்கப்படும்.',
      fbMsg: 'உங்கள் செய்தி', fbName: 'உங்கள் பெயர் (விருப்பம்)', fbContact: 'மின்னஞ்சல் அல்லது தொலைபேசி (பதில் வேண்டுமெனில்)',
      send: 'அனுப்பு', sending: 'அனுப்புகிறது…', fbThanks: 'ஜஸாகல்லாஹு கைரன்! உங்கள் செய்தி எங்களை அடைந்தது.', fbErr: 'அனுப்ப முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயலுங்கள்.', fbLater: 'சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.',
      dvTitle: 'தினசரி வசனம்', dvIntro: 'கடவுள் நாடினால், தினமும் 5 முறை — காலை 7, காலை 11, மதியம் 3, மாலை 7, இரவு 10 மணிக்கு — ஒரு வசனம் மென்மையான நினைவூட்டலாக வரும்.',
      dvTime: 'நேரம்', dvLang: 'மொழி', dvOn: 'இயக்கு', dvSave: 'சேமி', dvOff: 'நிறுத்து', dvTest: 'இப்போது சோதனை அனுப்பு',
      dvIsOn: 'இயக்கத்தில் — காலை 7, காலை 11, மதியம் 3, மாலை 7, இரவு 10 மணி', dvIsOff: 'நிறுத்தப்பட்டுள்ளது', dvDenied: 'இந்த செயலிக்கு அறிவிப்புகள் தடுக்கப்பட்டுள்ளன. தொலைபேசி அமைப்புகளில் அனுமதித்து மீண்டும் முயலுங்கள்.',
      dvNo: 'இந்த உலாவியில் அறிவிப்புகள் இயலாது. Google Play செயலி அல்லது Chrome-ஐப் பயன்படுத்துங்கள்.', dvTestSent: 'சோதனை அனுப்பப்பட்டது. சில விநாடிகளில் வரும்.', dvWorking: 'காத்திருங்கள்…',
      cont: 'இங்கிருந்து தொடர', go: 'தொடர்',
      night: 'சூரியன் மறைந்ததும் இரவு', nightNote: 'மஃரிபில் இரவு நிறத்துக்கும், சூரிய உதயத்தில் பகல் நிறத்துக்கும் மாறும்.',
      addTo: 'தொகுப்பில் சேர்', added: 'சேர்க்கப்பட்டது:', newCol: 'புதிய தொகுப்பு', name: 'பெயர்', create: 'உருவாக்கு',
      colEmpty: 'இன்னும் தொகுப்புகள் இல்லை. ஏதேனும் வசனத்தில் Bookmark குறியைத் தொட்டு "தொகுப்பில் சேர்" என்பதைத் தேர்ந்தெடுங்கள்.',
      verses: 'வசனங்கள்', share: 'பகிர்', del: 'தொகுப்பை நீக்கு', rename: 'பெயர் மாற்று', remove: 'நீக்கு', back: 'பின்செல்', copied: 'இணைப்பு நகலெடுக்கப்பட்டது',
      saveCol: 'பகிரப்பட்ட இந்தத் தொகுப்பைச் சேமிக்கவா?', save: 'சேமி', delConfirm: 'நீக்க மீண்டும் தொடுங்கள்'
    },
    hi: {
      dv: 'रोज़ की आयत', col: 'मेरे संग्रह', fb: 'सुझाव भेजें', close: 'बंद करें',
      fbTitle: 'सुझाव भेजें', fbIntro: 'आपको क्या पसंद आया, क्या मुश्किल लगा, या कोई गलती मिली, हमें लिखें। हर संदेश पढ़ा जाता है।',
      fbMsg: 'आपका संदेश', fbName: 'आपका नाम (वैकल्पिक)', fbContact: 'ईमेल या फ़ोन (वैकल्पिक, अगर जवाब चाहिए)',
      send: 'भेजें', sending: 'भेजा जा रहा है…', fbThanks: 'जज़ाकल्लाहु ख़ैरन! आपका संदेश हमें मिल गया।', fbErr: 'भेजा नहीं जा सका। इंटरनेट जाँचकर फिर कोशिश करें।', fbLater: 'थोड़ी देर बाद फिर कोशिश करें।',
      dvTitle: 'रोज़ की आयत', dvIntro: 'ख़ुदा ने चाहा तो, रोज़ 5 बार — सुबह 7, 11, दोपहर 3, शाम 7 और रात 10 बजे — एक आयत, एक नर्म याद दिलाने के रूप में आएगी।',
      dvTime: 'समय', dvLang: 'भाषा', dvOn: 'चालू करें', dvSave: 'सहेजें', dvOff: 'बंद करें', dvTest: 'अभी जाँच भेजें',
      dvIsOn: 'चालू — सुबह 7, 11, दोपहर 3, शाम 7 और रात 10 बजे', dvIsOff: 'बंद', dvDenied: 'इस ऐप के लिए सूचनाएँ बंद हैं। फ़ोन की सेटिंग में अनुमति दें, फिर कोशिश करें।',
      dvNo: 'यह ब्राउज़र सूचनाएँ नहीं दिखा सकता। Google Play ऐप या Chrome इस्तेमाल करें।', dvTestSent: 'जाँच भेजी गई। कुछ सेकंड में दिखेगी।', dvWorking: 'कृपया रुकें…',
      cont: 'यहाँ से आगे पढ़ें', go: 'आगे पढ़ें',
      night: 'सूरज डूबने पर रात', nightNote: 'मग़रिब पर रात के रंग और सूरज निकलने पर दिन के रंग में बदलता है।',
      addTo: 'संग्रह में जोड़ें', added: 'जोड़ा गया:', newCol: 'नया संग्रह', name: 'नाम', create: 'बनाएँ',
      colEmpty: 'अभी कोई संग्रह नहीं। किसी आयत पर Bookmark निशान दबाएँ, फिर "संग्रह में जोड़ें" चुनें।',
      verses: 'आयतें', share: 'शेयर', del: 'संग्रह हटाएँ', rename: 'नाम बदलें', remove: 'हटाएँ', back: 'वापस', copied: 'लिंक कॉपी हुआ',
      saveCol: 'यह शेयर किया गया संग्रह सहेजें?', save: 'सहेजें', delConfirm: 'हटाने के लिए फिर दबाएँ'
    }
  };
  function t(k) { return (S[L] && S[L][k]) || S.en[k] || k; }
  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function lsj(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var ICON = {
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    books: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h7M9 11h5"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chev: '<path d="M9 18l6-6-6-6"/>'
  };
  function svg(n, s) { return '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }

  /* ---------- styles ---------- */
  var css =
    '.xs-back{position:fixed;inset:0;z-index:85;background:rgba(0,0,0,.42);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .18s}' +
    '.xs-back.on{opacity:1}' +
    '.xs-box{width:min(440px,100%);max-height:min(82vh,640px);display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:var(--card);color:var(--ink);' +
    'border:1px solid color-mix(in srgb,var(--gold) 30%,var(--line));box-shadow:0 24px 60px -16px rgba(0,0,0,.5);transform:translateY(12px);transition:transform .2s}' +
    '.xs-back.on .xs-box{transform:none}' +
    '.xs-head{display:flex;align-items:center;gap:10px;padding:12px 10px 10px 18px;border-bottom:1px solid var(--line)}' +
    '.xs-title{flex:1;font:700 11px/1.2 Inter,-apple-system,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}' +
    '.xs-x{width:34px;height:34px;border-radius:50%;border:0;background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink);display:grid;place-items:center;cursor:pointer;flex:none}' +
    '.xs-body{overflow-y:auto;overscroll-behavior:contain;padding:16px 18px 18px;font:400 14.5px/1.55 Inter,-apple-system,sans-serif}' +
    '.xs-p{margin:0 0 12px;color:var(--muted)}' +
    '.xs-l{display:block;margin:10px 0 5px;font:600 12px/1.2 Inter,-apple-system,sans-serif;color:var(--muted)}' +
    '.xs-in,.xs-ta,.xs-sel{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid var(--line-strong);background:var(--bg-soft,var(--card));color:var(--ink);padding:10px 12px;font:400 15px/1.4 Inter,-apple-system,sans-serif}' +
    '.xs-ta{min-height:120px;resize:vertical}' +
    '.xs-in:focus,.xs-ta:focus,.xs-sel:focus{outline:2px solid color-mix(in srgb,var(--gold) 60%,transparent);outline-offset:1px}' +
    '.xs-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}' +
    '.xs-btn{flex:1 1 auto;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid var(--gold);background:transparent;color:var(--gold);font:700 14px/1 Inter,-apple-system,sans-serif;cursor:pointer}' +
    '.xs-btn.pri{background:var(--gold);color:var(--card)}' +
    '.xs-btn:disabled{opacity:.5;cursor:default}' +
    '.xs-msg{margin-top:12px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--gold) 12%,transparent);color:var(--ink);font-size:14px}' +
    '.xs-msg:empty{display:none}' +
    '.xs-status{display:inline-flex;align-items:center;gap:8px;font-weight:600;color:var(--ink)}' +
    '.xs-dot{width:9px;height:9px;border-radius:50%;background:color-mix(in srgb,var(--ink) 30%,transparent)}.xs-dot.on{background:#3fae6b}' +
    '.xs-list{display:flex;flex-direction:column;gap:6px}' +
    '.xs-item{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink);text-align:left;cursor:pointer;font:500 14.5px/1.35 Inter,-apple-system,sans-serif}' +
    '.xs-item:hover{background:color-mix(in srgb,var(--gold) 8%,transparent)}' +
    '.xs-item .xs-grow{flex:1;min-width:0}' +
    '.xs-item .xs-sub{display:block;font-size:12.5px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.xs-ref{flex:none;min-width:52px;padding:4px 8px;border-radius:9px;text-align:center;font:700 12.5px/1.2 Inter,-apple-system,sans-serif;color:var(--gold);background:color-mix(in srgb,var(--gold) 12%,transparent)}' +
    '.xs-check{flex:none;width:20px;height:20px;border-radius:6px;border:2px solid color-mix(in srgb,var(--ink) 30%,transparent);display:grid;place-items:center}' +
    '.xs-item.sel .xs-check{border-color:var(--gold);background:var(--gold)}.xs-item.sel .xs-check::after{content:"";width:6px;height:10px;border:solid var(--card);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-1px,-1px)}' +
    '.xs-mini{flex:none;width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:var(--muted);display:grid;place-items:center;cursor:pointer}' +
    '.xs-mini:hover{color:var(--ink);background:color-mix(in srgb,var(--ink) 8%,transparent)}' +
    '@media (max-width:520px){.xs-back{align-items:flex-end;padding:0}.xs-box{width:100%;max-height:88vh;border-radius:20px 20px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}}' +
    /* toast */
    '.xt{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:58;transform:translate(-50%,140%);opacity:0;transition:transform .3s,opacity .25s;' +
    'display:flex;align-items:center;gap:8px;max-width:calc(100% - 20px);padding:8px 8px 8px 16px;border-radius:999px;background:var(--card);color:var(--ink);' +
    'border:1px solid color-mix(in srgb,var(--gold) 40%,var(--line));box-shadow:0 12px 30px -10px rgba(0,0,0,.4);font:600 14px/1.2 Inter,-apple-system,sans-serif}' +
    '.xt.on{transform:translate(-50%,0);opacity:1}' +
    'body.qp-on .xt{bottom:calc(92px + env(safe-area-inset-bottom,0px))}' +
    '.xt .xt-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.xt button{flex:none;border:0;cursor:pointer;font:700 13.5px/1 Inter,-apple-system,sans-serif}' +
    '.xt .xt-go{height:34px;padding:0 14px;border-radius:999px;background:var(--gold);color:var(--card)}' +
    '.xt .xt-x{width:30px;height:30px;border-radius:50%;background:transparent;color:var(--muted);display:grid;place-items:center}' +
    /* settings switch */
    '.xn-row{display:flex;align-items:center;gap:12px;margin:-8px 0 18px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);cursor:pointer;background:transparent;width:100%;text-align:left;color:var(--ink)}' +
    '.xn-row .xn-t{flex:1;font:600 13.5px/1.3 Inter,-apple-system,sans-serif}.xn-row .xn-n{display:block;font:400 12px/1.35 Inter,-apple-system,sans-serif;color:var(--muted);margin-top:2px}' +
    '.xn-sw{flex:none;width:36px;height:21px;border-radius:21px;background:color-mix(in srgb,var(--ink) 18%,transparent);position:relative;transition:background .2s}' +
    '.xn-sw::after{content:"";position:absolute;top:2px;left:2px;width:17px;height:17px;border-radius:50%;background:var(--card);box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .2s}' +
    '.xn-row.on .xn-sw{background:var(--gold)}.xn-row.on .xn-sw::after{transform:translateX(15px)}';
  css += '.xs-th{font-weight:600;font-size:12.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin:18px 4px 6px}';
  var st = el('style'); st.id = 'extras-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  window.__qTopics = [
    { en: 'God alone', ta: 'கடவுள் மட்டுமே', hi: 'सिर्फ़ एक ख़ुदा', refs: ['112:1', '112:2', '112:3', '112:4', '2:163', '2:255', '3:18', '20:14', '21:25', '39:45', '4:48'] },
    { en: 'Prayer (Salat)', ta: 'தொழுகை (ஸலாத்)', hi: 'नमाज़ (सलात)', refs: ['2:43', '2:153', '2:238', '4:103', '5:6', '11:114', '17:78', '29:45', '62:9'] },
    { en: 'Charity', ta: 'தர்மம்', hi: 'दान (ज़कात)', refs: ['2:177', '2:261', '2:267', '2:271', '2:274', '3:92', '6:141', '9:60', '57:18', '64:16'] },
    { en: 'Patience', ta: 'பொறுமை', hi: 'सब्र', refs: ['2:155', '2:156', '3:200', '8:46', '16:127', '31:17', '39:10', '94:5', '94:6', '103:3'] },
    { en: 'Death and the Hereafter', ta: 'மரணமும் மறுமையும்', hi: 'मौत और आख़िरत', refs: ['2:154', '3:169', '3:185', '21:35', '23:99', '23:100', '29:64', '40:39', '57:20', '99:7', '99:8'] },
    { en: 'Forgiveness and mercy', ta: 'மன்னிப்பும் கருணையும்', hi: 'माफ़ी और रहमत', refs: ['2:186', '3:135', '4:110', '6:54', '7:156', '15:49', '25:70', '39:53', '40:60', '42:25'] },
    { en: 'Parents and family', ta: 'பெற்றோரும் குடும்பமும்', hi: 'माता-पिता और परिवार', refs: ['2:83', '4:36', '6:151', '17:23', '17:24', '25:74', '29:8', '30:21', '31:14', '46:15'] },
    { en: 'Knowledge and reflection', ta: 'கல்வியும் சிந்தனையும்', hi: 'ज्ञान और चिंतन', refs: ['3:190', '3:191', '20:114', '38:29', '39:9', '47:24', '54:17', '58:11', '96:1', '96:5'] },
    { en: 'Gratitude', ta: 'நன்றியுணர்வு', hi: 'शुक्र', refs: ['2:152', '2:172', '14:7', '16:18', '27:40', '31:12', '34:13', '39:66', '76:3'] },
    { en: 'Honesty and justice', ta: 'நேர்மையும் நீதியும்', hi: 'ईमानदारी और इंसाफ़', refs: ['2:42', '4:58', '4:135', '5:8', '16:90', '17:35', '33:70', '49:6', '49:12', '83:1'] },
    { en: 'The Quran', ta: 'குர்ஆன்', hi: 'क़ुरआन', refs: ['2:2', '4:82', '6:38', '6:114', '12:2', '15:9', '16:89', '17:9', '39:23', '54:17'] }
  ];

  /* ---------- panel ---------- */
  var openPanel = null;
  function panel(title, build) {
    closePanel();
    var back = el('div', 'xs-back');
    var box = el('div', 'xs-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    var head = el('div', 'xs-head');
    var ti = el('div', 'xs-title', title);
    var x = el('button', 'xs-x'); x.type = 'button'; x.setAttribute('aria-label', t('close')); x.innerHTML = svg('x', 16);
    head.appendChild(ti); head.appendChild(x);
    var body = el('div', 'xs-body');
    box.appendChild(head); box.appendChild(body); back.appendChild(box);
    back.addEventListener('click', function (e) { if (e.target === back) closePanel(); });
    x.addEventListener('click', closePanel);
    document.body.appendChild(back);
    openPanel = { back: back, body: body, title: ti };
    build(body, openPanel);
    setTimeout(function () { back.classList.add('on'); }, 20);
    return openPanel;
  }
  function closePanel() {
    if (!openPanel) return;
    var b = openPanel.back; openPanel = null;
    b.classList.remove('on');
    setTimeout(function () { b.remove(); }, 200);
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPanel && !document.querySelector('.cs-back')) closePanel(); });
  function closeSidebarOnPhone() {
    if (window.innerWidth >= 1024) return;
    var c = document.querySelector('aside.sidebar button[title="Close sidebar"]');
    if (c) c.click();
  }

  /* ---------- toast ---------- */
  var toastEl = null, toastT = null;
  function toast(text, goLabel, onGo, ms) {
    if (!toastEl) {
      toastEl = el('div', 'xt'); toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = '';
    toastEl.appendChild(el('span', 'xt-t', text));
    if (goLabel) {
      var g = el('button', 'xt-go', goLabel); g.type = 'button';
      g.addEventListener('click', function () { hideToast(); onGo(); });
      toastEl.appendChild(g);
    }
    var x = el('button', 'xt-x'); x.type = 'button'; x.setAttribute('aria-label', t('close')); x.innerHTML = svg('x', 14);
    x.addEventListener('click', hideToast);
    toastEl.appendChild(x);
    setTimeout(function () { toastEl.classList.add('on'); }, 20);
    clearTimeout(toastT);
    toastT = setTimeout(hideToast, ms || 9000);
  }
  function hideToast() { if (toastEl) toastEl.classList.remove('on'); clearTimeout(toastT); }

  /* ---------- open a verse ---------- */
  function goVerse(s, a) {
    var q = window.__qp;
    if (q && typeof q.go === 'function') { try { q.go(s, a); return; } catch (e) {} }
    var v = document.getElementById('v-' + s + '-' + a);
    if (v) { v.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    try { localStorage.setItem('quranLastPos', JSON.stringify({ s: s, a: a })); } catch (e) {}
    location.hash = '#/' + s + '/' + a; location.reload();
  }
  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.type === 'open-verse' && d.s && d.a) goVerse(+d.s, +d.a);
    });
  }

  /* ---------- verse text (for lists) ---------- */
  var dataP = null;
  function verseData() {
    if (!dataP) {
      dataP = fetch('quran-data.json').then(function (r) { return r.json(); }).then(function (arr) {
        var m = {};
        for (var i = 0; i < arr.length; i++) { var r = arr[i]; m[r.Surah + ':' + r.Ayah] = r; }
        return m;
      }).catch(function () { dataP = null; return {}; });
    }
    return dataP;
  }
  function verseText(r) {
    if (!r) return '';
    var v = L === 'ta' ? r.Tamil : L === 'hi' ? r.Hindi : r.English;
    return String(v || r.English || '').replace(/\*/g, '').trim();
  }
  function suraName(n) {
    try { var s = surahs[n - 1]; var nm = L === 'ta' ? s.ta : L === 'hi' ? s.hi : s.en; return String(nm || s.en).replace(/\s*\(.*\)\s*$/, ''); } catch (e) { return 'Chapter ' + n; }
  }

  /* ================= 1. FEEDBACK ================= */
  function openFeedback() {
    panel(t('fbTitle'), function (b) {
      b.appendChild(el('p', 'xs-p', t('fbIntro')));
      var lm = el('label', 'xs-l', t('fbMsg')); var ta = el('textarea', 'xs-ta'); ta.maxLength = 3000; lm.htmlFor = ta.id = 'xs-fb-m';
      var ln = el('label', 'xs-l', t('fbName')); var nm = el('input', 'xs-in'); nm.maxLength = 120; ln.htmlFor = nm.id = 'xs-fb-n'; nm.autocomplete = 'name';
      var lc = el('label', 'xs-l', t('fbContact')); var ct = el('input', 'xs-in'); ct.maxLength = 160; lc.htmlFor = ct.id = 'xs-fb-c';
      var hp = el('input'); hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
      var prev = lsj('quranFeedbackMe', {}); nm.value = prev.n || ''; ct.value = prev.c || '';
      var row = el('div', 'xs-row'); var send = el('button', 'xs-btn pri', t('send')); send.type = 'button'; row.appendChild(send);
      var msg = el('div', 'xs-msg');
      [lm, ta, ln, nm, lc, ct, hp, row, msg].forEach(function (x) { b.appendChild(x); });
      setTimeout(function () { try { ta.focus(); } catch (e) {} }, 250);
      send.addEventListener('click', function () {
        var m = ta.value.trim();
        if (m.length < 2) { ta.focus(); return; }
        send.disabled = true; send.textContent = t('sending'); msg.textContent = '';
        ls('quranFeedbackMe', JSON.stringify({ n: nm.value.trim(), c: ct.value.trim() }));
        fetch('feedback.php', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: m, name: nm.value.trim(), contact: ct.value.trim(), website: hp.value,
            page: location.pathname + location.hash, lang: L })
        }).then(function (r) {
          if (r.status === 429) throw new Error('later');
          return r.json();
        }).then(function (j) {
          if (!j || !j.ok) throw new Error('x');
          ta.value = ''; msg.textContent = t('fbThanks'); send.textContent = t('send'); send.disabled = false;
        }).catch(function (e) {
          msg.textContent = e && e.message === 'later' ? t('fbLater') : t('fbErr');
          send.textContent = t('send'); send.disabled = false;
        });
      });
    });
  }

  /* ================= 2. DAILY VERSE ================= */
  var DV_KEY = 'quranDailyVerse';
  function dvSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function b64uToBytes(s) {
    var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    var a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a;
  }
  function getSub(create) {
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        if (s || !create) return s;
        return fetch('daily-verse.php?a=key', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(j.key) });
        });
      });
    });
  }
  function dvPost(action, body) {
    return fetch('daily-verse.php?a=' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j.status = r.status; return j; }); });
  }
  function openDaily() {
    panel(t('dvTitle'), function (b) {
      b.appendChild(el('p', 'xs-p', t('dvIntro')));
      if (!dvSupported()) { b.appendChild(el('div', 'xs-msg', t('dvNo'))); return; }
      var cfg = lsj(DV_KEY, { on: false, time: '06:00', lang: L });
      var status = el('div', 'xs-status'); var dot = el('span', 'xs-dot'); var stt = el('span');
      status.appendChild(dot); status.appendChild(stt); b.appendChild(status);
      var lt = el('label', 'xs-l', t('dvTime')); var sel = el('select', 'xs-sel'); lt.htmlFor = sel.id = 'xs-dv-t';
      for (var h = 4; h < 24; h++) for (var m = 0; m < 60; m += 30) {
        var v = (h < 10 ? '0' : '') + h + ':' + (m ? '30' : '00');
        var o = el('option', null, v); o.value = v; sel.appendChild(o);
      }
      sel.value = cfg.time || '06:00';
      var ll = el('label', 'xs-l', t('dvLang')); var lsel = el('select', 'xs-sel'); ll.htmlFor = lsel.id = 'xs-dv-l';
      [['en', 'English'], ['ta', 'தமிழ்'], ['hi', 'हिन्दी']].forEach(function (p) { var o = el('option', null, p[1]); o.value = p[0]; lsel.appendChild(o); });
      lsel.value = cfg.lang || L;
      var row = el('div', 'xs-row');
      var on = el('button', 'xs-btn pri'); on.type = 'button';
      var off = el('button', 'xs-btn', t('dvOff')); off.type = 'button';
      var test = el('button', 'xs-btn', t('dvTest')); test.type = 'button';
      var msg = el('div', 'xs-msg');
      [ll, lsel].forEach(function (x) { b.appendChild(x); });
      row.appendChild(on); row.appendChild(off); b.appendChild(row);
      var row2 = el('div', 'xs-row'); b.appendChild(msg);
      function paint() {
        dot.classList.toggle('on', !!cfg.on);
        stt.textContent = cfg.on ? t('dvIsOn') : t('dvIsOff');
        on.textContent = cfg.on ? t('dvSave') : t('dvOn');
        off.style.display = cfg.on ? '' : 'none';
        row2.style.display = cfg.on ? '' : 'none';
      }
      paint();
      function busy(x) { [on, off, test].forEach(function (bt) { bt.disabled = x; }); if (x) msg.textContent = t('dvWorking'); }
      on.addEventListener('click', function () {
        busy(true);
        Promise.resolve(Notification.permission === 'granted' ? 'granted' : Notification.requestPermission()).then(function (p) {
          if (p !== 'granted') throw new Error('denied');
          return getSub(true);
        }).then(function (sub) {
          return dvPost('sub', { endpoint: sub.endpoint, time: sel.value, tz: -new Date().getTimezoneOffset(), lang: lsel.value });
        }).then(function (j) {
          if (!j.ok) throw new Error('x');
          cfg = { on: true, time: sel.value, lang: lsel.value }; ls(DV_KEY, JSON.stringify(cfg));
          busy(false); msg.textContent = ''; paint();
        }).catch(function (e) {
          busy(false); msg.textContent = e && e.message === 'denied' ? t('dvDenied') : t('fbErr');
        });
      });
      off.addEventListener('click', function () {
        busy(true);
        getSub(false).then(function (sub) {
          if (!sub) return null;
          return dvPost('unsub', { endpoint: sub.endpoint }).then(function () { return sub.unsubscribe(); });
        }).catch(function () {}).then(function () {
          cfg.on = false; ls(DV_KEY, JSON.stringify(cfg)); busy(false); msg.textContent = ''; paint();
        });
      });
      test.addEventListener('click', function () {
        busy(true);
        getSub(false).then(function (sub) {
          if (!sub) throw new Error('x');
          return dvPost('test', { endpoint: sub.endpoint });
        }).then(function (j) {
          busy(false); msg.textContent = j.ok ? t('dvTestSent') : (j.status === 429 ? t('fbLater') : t('fbErr'));
        }).catch(function () { busy(false); msg.textContent = t('fbErr'); });
      });
    });
  }

  /* ================= 8. CONTINUE FROM ================= */
  var POS_KEY = 'quranChapterPos';
  var curChapter = 0, posTimer = null, offeredFor = {}, chapterOpenedAt = 0;
  function readerChapter() {
    var m = document.querySelector('main[data-n]');
    if (!m || !document.querySelector('main [id^="v-"]')) return 0;
    return +m.getAttribute('data-n') || 0;
  }
  function savePos() {
    var n = readerChapter(); if (!n) return;
    var nodes = document.querySelectorAll('main [id^="v-' + n + '-"]');
    var top = 70, found = 0;
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect();
      if (r.bottom > top) { found = +nodes[i].id.split('-')[2]; break; }
    }
    if (!found) return;
    var all = lsj(POS_KEY, {});
    all[n] = found; all._t = Date.now();
    ls(POS_KEY, JSON.stringify(all));
  }
  window.addEventListener('scroll', function () {
    clearTimeout(posTimer);
    posTimer = setTimeout(savePos, 700);
  }, { passive: true });
  function checkChapter() {
    var n = readerChapter();
    if (n === curChapter) return;
    curChapter = n; chapterOpenedAt = Date.now();
    hideToast();
    if (!n || offeredFor[n]) return;
    var a = +(lsj(POS_KEY, {})[n] || 0);
    if (a < 3) return;
    setTimeout(function () {
      if (readerChapter() !== n || window.scrollY > 400) return;
      if (/^#\/\d/.test(location.hash)) return;
      offeredFor[n] = 1;
      toast(t('cont') + ' ' + n + ':' + a + '?', t('go'), function () { goVerse(n, a); }, 10000);
    }, 1100);
  }

  /* ================= 7. NIGHT AFTER SUNSET ================= */
  var NIGHT_KEY = 'quranAutoNight', LOC_KEY = 'quranAutoNightLoc';
  function sunTimes(date, lat, lng) {
    var rad = Math.PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545;
    var d = date.valueOf() / dayMs - 0.5 + J1970 - J2000;
    var lw = rad * -lng, phi = rad * lat;
    var n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
    var ds = 0.0009 + lw / (2 * Math.PI) + n;
    var M = rad * (357.5291 + 0.98560028 * ds);
    var C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    var Lm = M + C + rad * 102.9372 + Math.PI;
    var dec = Math.asin(Math.sin(Lm) * Math.sin(rad * 23.4397));
    var Jnoon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * Lm);
    var w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
    var Jset = J2000 + 0.0009 + (w + lw) / (2 * Math.PI) + n + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * Lm);
    var Jrise = Jnoon - (Jset - Jnoon);
    var from = function (j) { return new Date((j + 0.5 - J1970) * dayMs); };
    return { rise: from(Jrise), set: from(Jset) };
  }
  var locBusy = false;
  function nightLoc() {
    var place = lsj('gaPlace', null), city = place && place.c ? String(place.c) : '';
    var saved = lsj(LOC_KEY, null);
    if (city && saved && saved.c === city && isFinite(saved.lat)) return saved;
    if (city && !locBusy && (!saved || saved.c !== city)) {
      locBusy = true;
      fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(city.split(',')[0]))
        .then(function (r) { return r.json(); }).then(function (j) {
          var g = j && j.results && j.results[0];
          if (g) { ls(LOC_KEY, JSON.stringify({ c: city, lat: g.latitude, lng: g.longitude })); nightCheck(true); }
        }).catch(function () {}).then(function () { locBusy = false; });
    }
    if (saved && isFinite(saved.lat)) return saved;
    /* no city saved: estimate from the phone's time zone (India: about 21°N, 82.5°E) */
    var off = -new Date().getTimezoneOffset();
    return { lat: off === 330 ? 21 : 25, lng: off / 4 };
  }
  var lastWant = null;
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function nightCheck(force) {
    if (ls(NIGHT_KEY) !== '1') { lastWant = null; return; }
    var p = nightLoc(), now = new Date(), s = sunTimes(now, p.lat, p.lng);
    var want = now < s.rise || now >= s.set;
    if (!force && want === lastWant) return;
    lastWant = want;
    if (want !== isDark()) {
      var b = document.querySelector('header button[title="Day / Night"]');
      if (b) b.click();
    }
  }
  function settingsRow() {
    var eb = null, list = document.querySelectorAll('.eyebrow');
    for (var i = 0; i < list.length; i++) { if (/^(theme|தோற்றம்|थीम)$/i.test(list[i].textContent.trim()) || list[i].getAttribute('data-x-theme')) { eb = list[i]; break; } }
    if (!eb) return;
    var seg = eb.nextElementSibling;
    if (!seg || (seg.nextElementSibling && seg.nextElementSibling.classList.contains('xn-row'))) return;
    eb.setAttribute('data-x-theme', '1');
    var b = el('button', 'xn-row'); b.type = 'button';
    var tx = el('span', 'xn-t', t('night')); tx.appendChild(el('span', 'xn-n', t('nightNote')));
    b.appendChild(tx); b.appendChild(el('span', 'xn-sw'));
    function paint() { var on = ls(NIGHT_KEY) === '1'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    b.addEventListener('click', function () { ls(NIGHT_KEY, ls(NIGHT_KEY) === '1' ? '0' : '1'); paint(); nightCheck(true); });
    paint();
    seg.parentNode.insertBefore(b, seg.nextSibling);
  }

  /* ================= 10. COLLECTIONS ================= */
  var COL_KEY = 'quranCollections';
  function cols() { var c = lsj(COL_KEY, []); return Array.isArray(c) ? c : []; }
  function saveCols(c) { ls(COL_KEY, JSON.stringify(c)); }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function refSort(a, b) { var x = a.split(':'), y = b.split(':'); return (x[0] - y[0]) || (x[1] - y[1]); }
  function pickCollection(ref) {
    panel(t('addTo') + ' · ' + ref, function (b) {
      var list = el('div', 'xs-list'); b.appendChild(list);
      function draw() {
        list.textContent = '';
        cols().forEach(function (c) {
          var it = el('button', 'xs-item' + (c.refs.indexOf(ref) >= 0 ? ' sel' : '')); it.type = 'button';
          it.appendChild(el('span', 'xs-check'));
          var g = el('span', 'xs-grow', c.name); g.appendChild(el('span', 'xs-sub', c.refs.length + ' ' + t('verses')));
          it.appendChild(g);
          it.addEventListener('click', function () {
            var all = cols(), cc = all.filter(function (z) { return z.id === c.id; })[0]; if (!cc) return;
            var i = cc.refs.indexOf(ref);
            if (i >= 0) cc.refs.splice(i, 1); else { cc.refs.push(ref); cc.refs.sort(refSort); }
            saveCols(all); draw();
          });
          list.appendChild(it);
        });
      }
      draw();
      var ln = el('label', 'xs-l', t('newCol')); var inp = el('input', 'xs-in'); inp.maxLength = 60; inp.placeholder = t('name'); ln.htmlFor = inp.id = 'xs-col-new';
      var row = el('div', 'xs-row'); var mk = el('button', 'xs-btn pri', t('create')); mk.type = 'button'; row.appendChild(mk);
      b.appendChild(ln); b.appendChild(inp); b.appendChild(row);
      function create() {
        var nm = inp.value.trim(); if (!nm) { inp.focus(); return; }
        var all = cols(); all.push({ id: newId(), name: nm, refs: [ref] }); saveCols(all);
        inp.value = ''; draw();
      }
      mk.addEventListener('click', create);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') create(); });
    });
  }
  function shareCollection(c) {
    var url = location.origin + location.pathname + '#c=' + encodeURIComponent(c.name) + '|' + c.refs.join(',');
    var text = c.name + '\n' + c.refs.join(', ') + '\n';
    if (navigator.share) { navigator.share({ title: c.name, text: text, url: url }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(text + url).then(function () { toast(t('copied')); }); } catch (e) {}
  }
  function openCollections(showId) {
    panel(t('col'), function (b, p) {
      function home() {
        p.title.textContent = t('col'); b.textContent = '';
        var all = cols();
        if (!all.length) { b.appendChild(el('p', 'xs-p', t('colEmpty'))); topicsList(b); return; }
        var list = el('div', 'xs-list'); b.appendChild(list);
        all.forEach(function (c) {
          var it = el('button', 'xs-item'); it.type = 'button';
          var g = el('span', 'xs-grow', c.name); g.appendChild(el('span', 'xs-sub', c.refs.length + ' ' + t('verses') + (c.refs.length ? ' · ' + c.refs.slice(0, 4).join(', ') : '')));
          it.appendChild(g);
          var ch = el('span'); ch.innerHTML = svg('chev', 16); ch.style.color = 'var(--muted)'; it.appendChild(ch);
          it.addEventListener('click', function () { one(c.id); });
          list.appendChild(it);
        });
        topicsList(b);
      }
      function topicsList(bx) {
        var TP = window.__qTopics || [];
        var h = el('div', 'xs-th', L === 'ta' ? 'தலைப்புகள்' : L === 'hi' ? 'विषय' : 'Topics');
        bx.appendChild(h);
        var tl = el('div', 'xs-list'); bx.appendChild(tl);
        TP.forEach(function (tp, i) {
          var it = el('button', 'xs-item'); it.type = 'button';
          var g = el('span', 'xs-grow', tp[L] || tp.en); g.appendChild(el('span', 'xs-sub', tp.refs.length + ' ' + t('verses')));
          it.appendChild(g);
          var ch = el('span'); ch.innerHTML = svg('chev', 16); ch.style.color = 'var(--muted)'; it.appendChild(ch);
          it.addEventListener('click', function () { topic(i); });
          tl.appendChild(it);
        });
      }
      function topic(i) {
        var tp = (window.__qTopics || [])[i]; if (!tp) { home(); return; }
        var nm = tp[L] || tp.en;
        p.title.textContent = nm; b.textContent = '';
        var list = el('div', 'xs-list'); b.appendChild(list);
        verseData().then(function (m) {
          tp.refs.forEach(function (ref) {
            var it = el('div', 'xs-item'); it.setAttribute('role', 'button'); it.tabIndex = 0;
            var sa = ref.split(':');
            it.appendChild(el('span', 'xs-ref', ref));
            var g = el('span', 'xs-grow', suraName(+sa[0])); g.appendChild(el('span', 'xs-sub', verseText(m[ref])));
            it.appendChild(g);
            var open = function () { closePanel(); closeSidebarOnPhone(); setTimeout(function () { goVerse(+sa[0], +sa[1]); }, 200); };
            it.addEventListener('click', open);
            it.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
            list.appendChild(it);
          });
        });
        var row = el('div', 'xs-row');
        var bk = el('button', 'xs-btn', t('back')); bk.type = 'button'; bk.addEventListener('click', home);
        var sv = el('button', 'xs-btn pri', t('save')); sv.type = 'button';
        sv.addEventListener('click', function () {
          var all = cols(), c = { id: newId(), name: nm, refs: tp.refs.slice() }; all.push(c); saveCols(all); one(c.id);
        });
        row.appendChild(bk); row.appendChild(sv); b.appendChild(row);
      }
      function one(id) {
        var c = cols().filter(function (z) { return z.id === id; })[0];
        if (!c) { home(); return; }
        p.title.textContent = c.name; b.textContent = '';
        var list = el('div', 'xs-list'); b.appendChild(list);
        verseData().then(function (m) {
          c.refs.forEach(function (ref) {
            var it = el('div', 'xs-item'); it.setAttribute('role', 'button'); it.tabIndex = 0;
            var sa = ref.split(':');
            it.appendChild(el('span', 'xs-ref', ref));
            var g = el('span', 'xs-grow', suraName(+sa[0])); g.appendChild(el('span', 'xs-sub', verseText(m[ref])));
            it.appendChild(g);
            var rm = el('button', 'xs-mini'); rm.type = 'button'; rm.setAttribute('aria-label', t('remove')); rm.innerHTML = svg('x', 14);
            rm.addEventListener('click', function (e) {
              e.stopPropagation();
              var all = cols(), cc = all.filter(function (z) { return z.id === id; })[0];
              if (cc) { cc.refs = cc.refs.filter(function (r) { return r !== ref; }); saveCols(all); }
              one(id);
            });
            it.appendChild(rm);
            var open = function () { closePanel(); closeSidebarOnPhone(); setTimeout(function () { goVerse(+sa[0], +sa[1]); }, 200); };
            it.addEventListener('click', open);
            it.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
            list.appendChild(it);
          });
        });
        var row = el('div', 'xs-row');
        var bk = el('button', 'xs-btn', t('back')); bk.type = 'button'; bk.addEventListener('click', home);
        var sh = el('button', 'xs-btn pri', t('share')); sh.type = 'button'; sh.addEventListener('click', function () { shareCollection(c); });
        row.appendChild(bk); if (c.refs.length) row.appendChild(sh); b.appendChild(row);
        var row2 = el('div', 'xs-row');
        var rn = el('button', 'xs-btn', t('rename')); rn.type = 'button';
        rn.addEventListener('click', function () {
          var nm = window.prompt(t('name'), c.name); if (!nm || !nm.trim()) return;
          var all = cols(), cc = all.filter(function (z) { return z.id === id; })[0]; if (cc) { cc.name = nm.trim().slice(0, 60); saveCols(all); } one(id);
        });
        var dl = el('button', 'xs-btn', t('del')); dl.type = 'button'; var armed = false;
        dl.addEventListener('click', function () {
          if (!armed) { armed = true; dl.textContent = t('delConfirm'); setTimeout(function () { armed = false; dl.textContent = t('del'); }, 3000); return; }
          saveCols(cols().filter(function (z) { return z.id !== id; })); home();
        });
        row2.appendChild(rn); row2.appendChild(dl); b.appendChild(row2);
      }
      if (showId) one(showId); else home();
    });
  }
  /* Bookmark button on a verse → offer "Add to a collection" */
  document.addEventListener('click', function (e) {
    var bt = e.target && e.target.closest && e.target.closest('button[title="Bookmark"]');
    if (!bt) return;
    var card = bt.closest('[id^="v-"]'); if (!card) return;
    var p = card.id.split('-'); if (p.length < 3) return;
    var ref = p[1] + ':' + p[2];
    setTimeout(function () { toast(ref, t('addTo'), function () { pickCollection(ref); }, 7000); }, 250);
  }, true);
  /* shared collection link: #c=Name|2:255,3:8 */
  function importShared() {
    var m = location.hash.match(/^#c=([^|]*)\|([\d:,]+)$/);
    if (!m) return;
    var name = decodeURIComponent(m[1]).slice(0, 60) || t('newCol');
    var refs = m[2].split(',').filter(function (r) { return /^\d{1,3}:\d{1,3}$/.test(r); }).slice(0, 300);
    if (!refs.length) return;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    panel(t('saveCol'), function (b) {
      b.appendChild(el('p', 'xs-p', name + ' · ' + refs.length + ' ' + t('verses')));
      b.appendChild(el('p', 'xs-p', refs.join(', ')));
      var row = el('div', 'xs-row'); var sv = el('button', 'xs-btn pri', t('save')); sv.type = 'button';
      sv.addEventListener('click', function () {
        var all = cols(), c = { id: newId(), name: name, refs: refs.sort(refSort) }; all.push(c); saveCols(all); openCollections(c.id);
      });
      row.appendChild(sv); b.appendChild(row);
    });
  }

  /* ---------- side menu entries ---------- */
  function sideEntries() {
    var sb = document.querySelector('aside.sidebar'); if (!sb) return;
    if (sb.querySelector('.xs-side')) return;
    var first = sb.querySelector('.side-link'); if (!first) return;
    var block = first.parentElement;
    [['bell', t('dv'), openDaily], ['books', t('col'), function () { openCollections(); }], ['chat', t('fb'), openFeedback]].forEach(function (d) {
      var b = el('button', 'side-link xs-side'); b.type = 'button';
      b.innerHTML = svg(d[0], 16) + ' ';
      b.appendChild(document.createTextNode(d[1]));
      b.addEventListener('click', function () { closeSidebarOnPhone(); setTimeout(d[2], 120); });
      block.appendChild(b);
    });
  }

  /* ---------- loop ---------- */
  var queued = false;
  function tick() {
    queued = false;
    sideEntries();
    settingsRow();
    checkChapter();
  }
  function queue() { if (queued) return; queued = true; setTimeout(tick, 120); }
  function start() {
    tick();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    nightCheck(true);
    setInterval(function () { nightCheck(false); }, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) nightCheck(true); });
    setTimeout(importShared, 1500);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
