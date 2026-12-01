/* Interface wording in Tamil (kadavulmattum.org) and Hindi (ekkhuda.org). 24 Nov 2026.
   Only exact interface labels are changed (buttons, menus, headings, settings).
   Quran verses, footnotes and chapter names are never touched. */
(function () {
  'use strict';
  var H = location.hostname;
  var L = /kadavulmattum/.test(H) ? 'ta' : /ekkhuda/.test(H) ? 'hi' : '';
  if (!L) return;
  /* [english, tamil, hindi]  ('' = leave as it is) */
  var W = [
    ['Skip to main content', 'முதன்மைப் பகுதிக்குச் செல்', 'मुख्य हिस्से पर जाएँ'],
    ['View', 'காட்சி', 'दृश्य'],
    ['Verse', 'வசனம்', 'आयत'],
    ['Word', 'சொல்', 'शब्द'],
    ['Reading', 'வாசிப்பு', 'पठन'],
    ['Ask Bayyinah', 'பய்யினாவிடம் கேள்', 'बय्यिना से पूछें'],
    ['Browse', 'உலாவு', 'ब्राउज़ करें'],
    ['Bookmarks', 'புத்தகக்குறிகள்', 'बुकमार्क'],
    ['Order:', 'வரிசை:', 'क्रम:'],
    ['Standard', 'வழக்கமான', 'सामान्य'],
    ['Install app', 'செயலியை நிறுவு', 'ऐप इंस्टॉल करें'],
    ['Table of contents', 'பொருளடக்கம்', 'विषय सूची'],
    ['Show', 'காட்டு', 'दिखाएँ'],
    ['Chapter', 'அத்தியாயம்', 'सुरह'],
    ['Meccan', 'மக்கீ', 'मक्की'],
    ['Medinan', 'மதனீ', 'मदनी'],
    ['verses', 'வசனங்கள்', 'आयतें'],
    ['Play chapter', 'அத்தியாயம் கேட்க', 'सुरह सुनें'],
    ['Pause', 'இடைநிறுத்து', 'रोकें'],
    ['Resume', 'தொடர்', 'जारी रखें'],
    ['Stop', 'நிறுத்து', 'बंद करें'],
    ['Quiz', 'வினாடி வினா', 'क्विज़'],
    ['All chapters', 'அனைத்து அத்தியாயங்கள்', 'सभी सुरह'],
    ['Footnote', '', 'फ़ुटनोट'],
    ['Next →', 'அடுத்து →', 'अगला →'],
    ['Preparing your reader…', 'தயாராகிறது…', 'तैयार हो रहा है…'],
    ['Continue with Google', 'Google மூலம் தொடர்', 'Google से जारी रखें'],
    ['Continue as guest →', 'விருந்தினராகத் தொடர் →', 'मेहमान के रूप में जारी रखें →'],
    ['As a guest, your bookmarks are saved on this device only.', 'விருந்தினராக, உங்கள் புத்தகக்குறிகள் இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும்.', 'मेहमान के रूप में आपके बुकमार्क सिर्फ़ इसी डिवाइस पर सहेजे जाते हैं।'],
    ['Assalamu alaikum', 'அஸ்ஸலாமு அலைக்கும்', 'अस्सलामु अलैकुम'],
    ['The Final Scripture', 'இறுதி வேதம்', 'आख़िरी किताब'],
    ['Arabic · English · Tamil · Hindi', 'அரபு · ஆங்கிலம் · தமிழ் · இந்தி', 'अरबी · अंग्रेज़ी · तमिल · हिन्दी'],
    ['or', 'அல்லது', 'या'],
    ['Ask Bayyinah — AI Quran assistant', 'பய்யினாவிடம் கேள் — AI குர்ஆன் உதவியாளர்', 'बय्यिना से पूछें — AI क़ुरआन सहायक'],
    ['Continue reading', 'தொடர்ந்து படிக்க', 'आगे पढ़ें'],
    ['· verse', '· வசனம்', '· आयत'],
    ['% of the Quran · Chapter', '% குர்ஆன் · அத்தியாயம்', '% क़ुरआन · सुरह'],
    ['of 114', '/ 114', '/ 114'],
    ['Goal reached today — Alhamdulillah', 'இன்றைய இலக்கு நிறைவு — அல்ஹம்துலில்லாஹ்', 'आज का लक्ष्य पूरा — अल्हम्दुलिल्लाह'],
    ['Finish the Quran at your own pace — set a reading plan →', 'உங்கள் வேகத்தில் குர்ஆனை முடிக்க — வாசிப்புத் திட்டம் அமைக்க →', 'अपनी रफ़्तार से क़ुरआन पूरा करें — पढ़ने की योजना बनाएँ →'],
    ['Daily goal', 'தினசரி இலக்கு', 'रोज़ का लक्ष्य'],
    ['Khatm journey', 'கத்ம் பயணம்', 'ख़त्म का सफ़र'],
    ['Tap a sura to open it', 'திறக்க ஒரு அத்தியாயத்தைத் தொடுங்கள்', 'खोलने के लिए किसी सुरह को छुएँ'],
    ['Show journey map', 'பயண வரைபடம் காட்டு', 'सफ़र का नक्शा दिखाएँ'],
    ['Verse of the day', 'இன்றைய வசனம்', 'आज की आयत'],
    ['Listen', 'கேள்', 'सुनें'],
    ['Read in context', 'சூழலில் படிக்க', 'संदर्भ में पढ़ें'],
    ['Share', 'பகிர்', 'शेयर करें'],
    ['Copy', 'நகலெடு', 'कॉपी करें'],
    ['Explore', 'ஆராய', 'खोजें'],
    ['Random verse', 'ஏதேனும் ஒரு வசனம்', 'कोई भी आयत'],
    ['Open anywhere in the Quran', 'குர்ஆனில் எங்கிருந்தும் திறக்க', 'क़ुरआन में कहीं से भी खोलें'],
    ['Quran quiz', 'குர்ஆன் வினாடி வினா', 'क़ुरआन क्विज़'],
    ['Test what you remember', 'நினைவில் உள்ளதைச் சோதிக்க', 'जो याद है उसे परखें'],
    ['All 114 chapters', 'அனைத்து 114 அத்தியாயங்கள்', 'सभी 114 सुरह'],
    ['Settings', 'அமைப்புகள்', 'सेटिंग्स'],
    ['Account', 'கணக்கு', 'खाता'],
    ['Sign in with Google', 'Google மூலம் உள்நுழை', 'Google से साइन इन करें'],
    ['Sign out', 'வெளியேறு', 'साइन आउट'],
    ['Languages', 'மொழிகள்', 'भाषाएँ'],
    ['English', 'ஆங்கிலம்', 'अंग्रेज़ी'],
    ['Arabic', 'அரபு', 'अरबी'],
    ['Transliteration', 'ஒலிபெயர்ப்பு', 'लिप्यंतरण'],
    ['Dictionary language', 'அகராதி மொழி', 'शब्दकोश की भाषा'],
    ['Auto — match reading languages', 'தானாக — வாசிப்பு மொழிகளுக்கு ஏற்ப', 'अपने आप — पढ़ने की भाषाओं के अनुसार'],
    ['English only', 'ஆங்கிலம் மட்டும்', 'सिर्फ़ अंग्रेज़ी'],
    ['Continuous play — select range…', 'தொடர்ந்து கேட்க — பகுதியைத் தேர்ந்தெடு…', 'लगातार सुनें — हिस्सा चुनें…'],
    ['Text size', 'எழுத்து அளவு', 'अक्षरों का आकार'],
    ['Theme', 'தோற்றம்', 'थीम'],
    ['Day', 'பகல்', 'दिन'],
    ['Night', 'இரவு', 'रात'],
    ['Palette', 'வண்ணம்', 'रंग'],
    ['With each verse', 'ஒவ்வொரு வசனத்துடன்', 'हर आयत के साथ'],
    ['Word by word', 'சொல்லுக்குச் சொல்', 'शब्द-दर-शब्द'],
    ['Each Arabic word over its meaning', 'ஒவ்வொரு அரபுச் சொல்லும் அதன் பொருளுடன்', 'हर अरबी शब्द उसके अर्थ के साथ'],
    ['Read the Arabic in Latin letters', 'அரபியை ஆங்கில எழுத்துகளில் படிக்க', 'अरबी को लैटिन अक्षरों में पढ़ें'],
    ['Translations', 'மொழிபெயர்ப்புகள்', 'अनुवाद'],
    ['Your choices are remembered on this device.', 'உங்கள் தேர்வுகள் இந்தச் சாதனத்தில் நினைவில் வைக்கப்படும்.', 'आपकी पसंद इसी डिवाइस पर याद रखी जाती है।'],
    ['Search', 'தேடு', 'खोजें'],
    ['Close', 'மூடு', 'बंद करें'],
    ['Cancel', 'ரத்து', 'रद्द करें'],
    ['Save', 'சேமி', 'सहेजें'],
    ['Done', 'முடிந்தது', 'हो गया'],
    ['Back', 'பின்செல்', 'वापस'],
    ['Home', 'முகப்பு', 'होम'],
    ['Appendices', '', 'परिशिष्ट']
  ];
  var col = L === 'ta' ? 1 : 2;
  var MAP = Object.create(null);
  W.forEach(function (r) { if (r[col]) MAP[r[0]] = r[col]; });
  var day = { morning: ['காலை', 'सुबह'], afternoon: ['மதியம்', 'दोपहर'], evening: ['மாலை', 'शाम'], night: ['இரவு', 'रात'] };
  var RX = [
    [/^Chapter (\d+)$/, function (m) { return (L === 'ta' ? 'அத்தியாயம் ' : 'सुरह ') + m[1]; }],
    [/^(\d+) verses$/, function (m) { return m[1] + (L === 'ta' ? ' வசனங்கள்' : ' आयतें'); }],
    [/^(\d+) Chapters$/, function (m) { return m[1] + (L === 'ta' ? ' அத்தியாயங்கள்' : ' सुरह'); }],
    [/^Goal: (\d+)( ✎)?$/, function (m) { return (L === 'ta' ? 'இலக்கு: ' : 'लक्ष्य: ') + m[1] + (m[2] || ''); }],
    [/^(\d+) of 114 suras complete$/, function (m) { return L === 'ta' ? '114 இல் ' + m[1] + ' அத்தியாயங்கள் நிறைவு' : '114 में से ' + m[1] + ' सुरह पूरी'; }],
    [/^(\d+) of (\d+) verses read$/, function (m) { return L === 'ta' ? m[2] + ' இல் ' + m[1] + ' வசனங்கள் படிக்கப்பட்டன' : m[2] + ' में से ' + m[1] + ' आयतें पढ़ी गईं'; }],
    [/^(\d+) verses read today · (\d+)-day streak ✦$/, function (m) { return L === 'ta' ? 'இன்று ' + m[1] + ' வசனங்கள் · ' + m[2] + ' நாள் தொடர் ✦' : 'आज ' + m[1] + ' आयतें · लगातार ' + m[2] + ' दिन ✦'; }],
    [/^· Blessed (morning|afternoon|evening|night)$/, function (m) { var w = day[m[1]][L === 'ta' ? 0 : 1]; return L === 'ta' ? '· அருள் நிறைந்த ' + w : '· मुबारक ' + w; }],
    [/^\(through Surah (\d+)\)$/, function (m) { return L === 'ta' ? '(அத்தியாயம் ' + m[1] + ' வரை)' : '(सुरह ' + m[1] + ' तक)'; }]
  ];
  var PH = {
    'Search the Quran...': ['குர்ஆனில் தேடு...', 'क़ुरआन में खोजें...'],
    'Search the Quran…': ['குர்ஆனில் தேடு…', 'क़ुरआन में खोजें…'],
    'Search chapters...': ['அத்தியாயங்களைத் தேடு...', 'सुरह खोजें...'],
    'Search chapters…': ['அத்தியாயங்களைத் தேடு…', 'सुरह खोजें…']
  };

  function skip(p) {
    if (!p) return true;
    var tg = p.nodeName;
    if (tg === 'SCRIPT' || tg === 'STYLE' || tg === 'TEXTAREA' || tg === 'OPTION' && p.closest('.cs-back')) return true;
    if (p.isContentEditable) return true;
    /* inside a verse card only buttons may change; never verse text, footnotes or Arabic */
    var card = p.closest('[id^="v-"]');
    if (card && !p.closest('button')) return true;
    if (p.closest('.font-arabic,[dir="rtl"],.xs-back,.notranslate')) return true;
    return false;
  }
  function tr(node) {
    var v = node.nodeValue;
    if (!v) return;
    var s = v.trim();
    if (!s || s.length > 90 || !/[A-Za-z]/.test(s)) return;
    var out = MAP[s];
    if (!out) {
      for (var i = 0; i < RX.length; i++) { var m = s.match(RX[i][0]); if (m) { out = RX[i][1](m); break; } }
    }
    if (!out || out === s) return;
    if (skip(node.parentElement)) return;
    var lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
    node.nodeValue = lead + out + trail;
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { tr(root); return; }
    if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) tr(n);
    var ins = root.querySelectorAll ? root.querySelectorAll('input[placeholder]') : [];
    for (var i = 0; i < ins.length; i++) {
      var p = PH[ins[i].getAttribute('placeholder')];
      if (p) ins[i].setAttribute('placeholder', p[L === 'ta' ? 0 : 1]);
    }
    if (root.matches && root.matches('input[placeholder]')) {
      var q = PH[root.getAttribute('placeholder')];
      if (q) root.setAttribute('placeholder', q[L === 'ta' ? 0 : 1]);
    }
  }
  var pending = [], timer = null;
  function flush() {
    timer = null;
    var list = pending; pending = [];
    for (var i = 0; i < list.length; i++) walk(list[i]);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === 'characterData') pending.push(r.target);
        else if (r.type === 'attributes') pending.push(r.target);
        else for (var j = 0; j < r.addedNodes.length; j++) pending.push(r.addedNodes[j]);
      }
      if (!timer) timer = setTimeout(flush, 40);
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
