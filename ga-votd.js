/* GodAlone - Verse of the Day card (GA-VOTD v1). Shared by godalone.in, kadavulmattum.org and ekkhuda.org. */
(function () {
  "use strict";
  if (window.__gaVotd) return;
  window.__gaVotd = 1;
  var API = "https://godalone.in/wp-json/ga/v1/subscribe";
  var DATA = "https://godalone.in/quran/ga-votd-data.js?v=1";
  var host = location.hostname.replace(/^www\./, "");
  var lang = host === "kadavulmattum.org" ? "ta" : host === "ekkhuda.org" ? "hi" : "en";
  if (/^(en|ta|hi)$/.test(window.GA_VOTD_LANG || "")) lang = window.GA_VOTD_LANG;

  var ALL = {
    en: { title: "Verse of the day", q: "Quran", read: "Read in context", share: "Share", copied: "Copied - ready to paste.",
      remind: "Get reminders", tg: "Telegram", wa: "WhatsApp", cal: "Add daily reminder", ph: "Your email address", go: "Email me weekly",
      err: "Please enter a valid email address.", busy: "Sending...", ok: "Almost done - please open the email we just sent and confirm.",
      fail: "Sorry, something went wrong. Please try again in a moment.", note: "",
      calTitle: "Verse of the day - Quran", calDesc: "Take a quiet minute with today's verse:", emailLabel: "Email address" },
    ta: { title: "இன்றைய வசனம்", q: "குர்ஆன்", read: "முழுமையாக வாசிக்க", share: "பகிர்", copied: "நகலெடுக்கப்பட்டது.",
      remind: "நினைவூட்டல்கள் பெற", tg: "டெலிகிராம்", wa: "வாட்ஸ்அப்", cal: "தினசரி நினைவூட்டல்", ph: "உங்கள் மின்னஞ்சல்", go: "வாரந்தோறும் மின்னஞ்சல் அனுப்புங்கள்",
      err: "சரியான மின்னஞ்சல் முகவரியை உள்ளிடுங்கள்.", busy: "அனுப்புகிறது...", ok: "கிட்டத்தட்ட முடிந்தது - நாங்கள் அனுப்பிய மின்னஞ்சலைத் திறந்து உறுதிப்படுத்துங்கள்.",
      fail: "மன்னிக்கவும், ஏதோ தவறு நடந்தது. சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.", note: "",
      calTitle: "இன்றைய வசனம் - குர்ஆன்", calDesc: "இன்றைய வசனத்துடன் ஒரு அமைதியான நிமிடம்:", emailLabel: "மின்னஞ்சல் முகவரி" },
    hi: { title: "आज की आयत", q: "क़ुरआन", read: "संदर्भ सहित पढ़ें", share: "शेयर करें", copied: "कॉपी हो गया।",
      remind: "याद-दिहानी पाएँ", tg: "टेलीग्राम (अंग्रेज़ी)", wa: "व्हाट्सऐप", cal: "रोज़ाना रिमाइंडर", ph: "आपका ईमेल", go: "हर हफ़्ते ईमेल भेजें",
      err: "कृपया सही ईमेल पता लिखें।", busy: "भेज रहे हैं...", ok: "बस एक क़दम बाक़ी - हमने जो ईमेल भेजा है उसे खोलकर पुष्टि करें।",
      fail: "माफ़ कीजिए, कुछ गड़बड़ हो गई। कृपया थोड़ी देर बाद फिर कोशिश करें।", note: "अनुवाद: अंग्रेज़ी (इस आयत का हिंदी अनुवाद अभी उपलब्ध नहीं है)",
      calTitle: "आज की आयत - क़ुरआन", calDesc: "आज की आयत के साथ एक शांत मिनट:", emailLabel: "ईमेल पता" }
  };
  var S = ALL[lang];
  var LINKS = {
    en: { tg: "https://t.me/GodAlone_in", wa: "https://whatsapp.com/channel/0029VaFkTy8I1rcog5x40346" },
    ta: { tg: "https://t.me/kadavulmattum_org", wa: "https://whatsapp.com/channel/0029VaFhw4kK0IBpt9DOFC3G" },
    hi: { tg: "https://t.me/GodAlone_in", wa: "" }
  }[lang];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dayIdx() { var n = new Date(); return Math.floor((n.getTime() - n.getTimezoneOffset() * 60000) / 86400000); }

  var CSS = ".gadv{max-width:var(--maxw,1180px);margin:36px auto;padding:0 20px}" +
    ".gadv-card{position:relative;overflow:hidden;border:1px solid var(--line);border-radius:var(--radius-lg,28px);padding:30px 32px;background:radial-gradient(90% 140% at 100% 0%,rgba(229,185,78,.16),transparent 55%),radial-gradient(80% 120% at 0% 100%,rgba(20,184,166,.14),transparent 60%),var(--panel,#111B38);color:var(--ink);box-shadow:var(--shadow,0 24px 60px -34px rgba(0,0,0,.55))}" +
    ".gadv-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 14px;margin-bottom:12px}" +
    ".gadv-eyebrow{font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold-bright,#F7D97E);font-weight:700}" +
        ".gadv-ref{display:inline-block;padding:5px 12px;border-radius:99px;border:1px solid var(--line);font-size:13.5px;font-weight:600;color:var(--ink)}" +
    ".gadv-ar{font-family:var(--font-ar,'Amiri','Scheherazade New','Noto Naskh Arabic',serif);font-size:clamp(26px,4.2vw,38px);line-height:1.9;text-align:center;margin:8px 0 14px;color:var(--ink)}" +
    ".gadv-card .gadv-tr{margin:0 auto 18px;max-width:780px;text-align:center;font-size:clamp(17px,2.2vw,20px);line-height:1.65;color:var(--ink);font-style:normal;quotes:none}" +
    ".gadv-note{display:block;margin-top:8px;font-size:13.5px;color:var(--muted)}" +
    ".gadv-act,.gadv-chips,.gadv-form{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}" +
    ".gadv-act{margin-bottom:22px}.gadv-chips{margin-bottom:14px}" +
    ".gadv-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:10px 20px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none;transition:transform .15s,border-color .15s}" +
    ".gadv-btn:hover,.gadv-btn:focus-visible{border-color:var(--gold);transform:translateY(-1px)}" +
    ".gadv-btn:focus-visible,.gadv-form input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}" +
    ".gadv-pri{border:0;color:#1b1405;background:linear-gradient(135deg,#F7DD85,#E5B94E 55%,#C9922B)}" +
    ".gadv-btn[disabled]{opacity:.6;cursor:wait}" +
    ".gadv-rem{border-top:1px solid var(--line);padding-top:18px}" +
    ".gadv-remh{text-align:center;font-weight:700;margin-bottom:12px;color:var(--ink)}" +
    ".gadv-form input[type=email]{flex:1 1 240px;max-width:360px;min-height:44px;padding:10px 16px;border-radius:99px;border:1px solid var(--line);background:rgba(127,127,127,.1);color:var(--ink);font:inherit;font-size:16px}" +
    ".gadv-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0;overflow:hidden}" +
    ".gadv-msg{min-height:22px;margin:10px 0 0;text-align:center;font-size:14.5px;color:var(--ink-soft,var(--ink))}" +
    ".gadv-msg.bad{color:#ffb4a8}.theme-day .gadv-msg.bad{color:#b42318}" +
    "@media(max-width:600px){.gadv-card{padding:24px 18px}}";

  function place(el) {
    var a = document.querySelector("section.gaj") || document.getElementById("gaj-mount");
    if (a && a.parentNode) { a.parentNode.insertBefore(el, a.nextSibling); return true; }
    var n = document.querySelector(".newhere,#start");
    if (n && n.parentNode) { n.parentNode.insertBefore(el, n); return true; }
    var m = document.querySelector("main");
    if (m) { m.insertBefore(el, m.children[1] || null); return true; }
    return false;
  }

  function copy(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (res) {
      var x = document.createElement("textarea"); x.value = t; x.style.position = "fixed"; x.style.opacity = "0";
      document.body.appendChild(x); x.select(); try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(x); res();
    });
  }

  function icsText() {
    var n = new Date(); n.setDate(n.getDate() + 1);
    var p = function (x) { return ("0" + x).slice(-2); };
    var d = "" + n.getFullYear() + p(n.getMonth() + 1) + p(n.getDate());
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    var home = location.origin + "/";
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GodAlone//Verse of the Day//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:votd-" + lang + "@godalone.in", "DTSTAMP:" + stamp, "DTSTART:" + d + "T070000", "DTEND:" + d + "T071500", "RRULE:FREQ=DAILY",
      "SUMMARY:" + S.calTitle, "DESCRIPTION:" + S.calDesc + " " + home, "URL:" + home,
      "BEGIN:VALARM", "TRIGGER:PT0S", "ACTION:DISPLAY", "DESCRIPTION:" + S.calTitle, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  }

  function render() {
    var list = window.GA_VOTD;
    if (!list || !list.length || document.querySelector(".gadv")) return;
    var v = list[dayIdx() % list.length];
    var tr = v[lang] || v.en, trLang = v[lang] ? lang : "en";
    var refTxt = S.q + " " + v.s + ":" + v.a;
    var url = "https://godalone.in/quran/#/" + v.s + "/" + v.a;

    var st = document.createElement("style"); st.id = "gadv-css"; st.textContent = CSS; document.head.appendChild(st);
    var sec = document.createElement("section"); sec.className = "gadv"; sec.setAttribute("aria-label", S.title);
    var chips = '<a class="gadv-btn" href="' + esc(LINKS.tg) + '" target="_blank" rel="noopener">✈️ ' + esc(S.tg) + "</a>";
    if (LINKS.wa) chips += '<a class="gadv-btn" href="' + esc(LINKS.wa) + '" target="_blank" rel="noopener">💬 ' + esc(S.wa) + "</a>";
    chips += '<button type="button" class="gadv-btn" data-act="cal">🔔 ' + esc(S.cal) + "</button>";
    sec.innerHTML = '<div class="gadv-card">' +
      '<div class="gadv-top"><div class="gadv-eyebrow" role="heading" aria-level="2">✦ ' + esc(S.title) + '</div><span class="gadv-ref">' + esc(refTxt) + "</span></div>" +
      '<p class="gadv-ar" lang="ar" dir="rtl">' + esc(v.ar) + "</p>" +
      '<blockquote class="gadv-tr" lang="' + trLang + '" style="border:0;padding:0">' + esc(tr) + (trLang !== lang && S.note ? '<span class="gadv-note">' + esc(S.note) + "</span>" : "") + "</blockquote>" +
      '<div class="gadv-act"><a class="gadv-btn gadv-pri" href="' + esc(url) + '">' + esc(S.read) + ' →</a><button type="button" class="gadv-btn" data-act="share">↗ ' + esc(S.share) + "</button></div>" +
      '<div class="gadv-rem"><div class="gadv-remh">' + esc(S.remind) + '</div><div class="gadv-chips">' + chips + "</div>" +
      '<form class="gadv-form" novalidate><label class="gadv-hp" aria-hidden="true">Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label>' +
      '<input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="' + esc(S.ph) + '" aria-label="' + esc(S.emailLabel) + '">' +
      '<button type="submit" class="gadv-btn gadv-pri">✉️ ' + esc(S.go) + "</button></form>" +
      '<p class="gadv-msg" role="status" aria-live="polite"></p></div></div>';
    if (!place(sec)) return;

    var msg = sec.querySelector(".gadv-msg");
    function say(t, bad) { msg.textContent = t; msg.className = "gadv-msg" + (bad ? " bad" : ""); }

    sec.querySelector('[data-act="share"]').addEventListener("click", function () {
      var text = "“" + tr + "” - " + refTxt;
      if (navigator.share) { navigator.share({ title: S.title, text: text, url: url }).catch(function () {}); }
      else { copy(text + "\n" + url).then(function () { say(S.copied); }); }
    });
    sec.querySelector('[data-act="cal"]').addEventListener("click", function () {
      var blob = new Blob([icsText()], { type: "text/calendar;charset=utf-8" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "verse-of-the-day.ics";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
    var form = sec.querySelector("form"), btn = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = form.elements.email.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { say(S.err, true); form.elements.email.focus(); return; }
      btn.disabled = true; say(S.busy);
      var body = "email=" + encodeURIComponent(em) + "&lang=" + lang + "&website=" + encodeURIComponent(form.elements.website.value) + "&src=" + encodeURIComponent(host);
      fetch(API, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) { btn.disabled = false; if (j && j.ok) { say(S.ok); form.reset(); } else { say((j && j.error === "email") ? S.err : S.fail, true); } })
        .catch(function () { btn.disabled = false; say(S.fail, true); });
    });
  }

  function start() {
    if (window.GA_VOTD) return render();
    var s = document.createElement("script"); s.src = DATA; s.async = true; s.onload = render; document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
