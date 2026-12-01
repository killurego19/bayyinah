/* "Save for offline reading" (25-11-2026): one button in the side menu that stores every file the
   reader uses (app, styles, fonts, the full Quran text) in the app's own offline cache, so all
   114 chapters open with no internet. Audio still needs internet. Undo: remove this script tag. */
(function () {
  var T = {
    en: ["Save for offline reading", "Saving… ", "Saved for offline reading", "Could not save. Please try again with internet.", "Audio still needs internet."],
    ta: ["இணையமின்றி வாசிக்கச் சேமி", "சேமிக்கிறது… ", "இணையமின்றி வாசிக்கச் சேமிக்கப்பட்டது", "சேமிக்க முடியவில்லை. இணையத்துடன் மீண்டும் முயலவும்.", "ஒலி கேட்க இணையம் தேவை."],
    hi: ["ऑफ़लाइन पढ़ने के लिए सेव करें", "सेव हो रहा है… ", "ऑफ़लाइन पढ़ने के लिए सेव हो गया", "सेव नहीं हो सका। इंटरनेट के साथ फिर कोशिश करें।", "ऑडियो के लिए इंटरनेट चाहिए।"]
  };
  function L() {
    var l = document.documentElement.getAttribute("data-cl-lang") || (/kadavulmattum/.test(location.hostname) ? "ta" : (/ekkhuda/.test(location.hostname) ? "hi" : "en"));
    return T[l] || T.en;
  }
  var KEY = "qOfflineSaved", SET = "|v2", working = false;
  var ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="M7 10l5 5 5-5"></path><path d="M4 21h16"></path></svg> ';
  var DONE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"></path></svg> ';

  function saved() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  function label(b, txt, done) { b.innerHTML = (done ? DONE : ICON) + txt; }

  function urls() {
    var base = location.origin + "/quran/", set = {};
    function add(u) {
      if (!u) return;
      try { u = new URL(u, base).href; } catch (e) { return; }
      if (u.indexOf(base) !== 0) return;                        // only this app's own files
      if (/\.php(\?|$)/.test(u) || /\.(mp3|ogg|wav)(\?|$)/.test(u)) return;
      set[u.split("#")[0]] = 1;
    }
    ["./", "index.html", "manifest.webmanifest", "fonts/uthmanic-hafs.woff2", "icons/icon-192.png", "icons/icon-512.png"].forEach(add);
    (performance.getEntriesByType ? performance.getEntriesByType("resource") : []).forEach(function (r) { add(r.name); });
    [].forEach.call(document.scripts, function (s) { add(s.src); });
    [].forEach.call(document.querySelectorAll('link[rel="stylesheet"],link[rel="manifest"],link[rel="icon"]'), function (l) { add(l.href); });
    return Object.keys(set);
  }
  /* v2: word-by-word for all 114 chapters, word roots, dictionary, appendices and the saved quiz questions.
     These are only loaded when a reader opens them, so the page list above misses most of them. */
  function extras() {
    var base = location.origin + "/quran/", out = [];
    for (var n = 1; n <= 114; n++) out.push(base + "data/wbw/" + n + ".json");
    ["data/roots.json", "data/root-meanings.json", "data/dictionary.json", "data/appendices.json",
     "quiz-bank-en.json?v=1", "quiz-bank-ta.json?v=1", "quiz-bank-hi.json?v=1"].forEach(function (f) { out.push(base + f); });
    return out;
  }

  function run(b) {
    if (working) return;
    var t = L();
    if (!("caches" in window) || !navigator.serviceWorker || !navigator.onLine) { b.title = t[3]; label(b, t[3]); return; }
    working = true;
    caches.keys().then(function (keys) {
      var name = keys.filter(function (k) { return /^quran-/.test(k); }).sort().pop();
      if (!name) throw new Error("no cache");
      b.dataset.cache = name;
      return caches.open(name);
    }).then(function (cache) {
      var must = urls(), opt = extras().filter(function (u) { return must.indexOf(u) < 0; });
      var list = must.concat(opt), done = 0, bad = 0;
      label(b, t[1] + "0/" + list.length);
      var i = 0;
      function next() {
        if (i >= list.length) return Promise.resolve();
        var u = list[i++];
        return fetch(u, { cache: "no-cache", credentials: "same-origin" }).then(function (r) {
          if (r.ok) return cache.put(u, r); if (must.indexOf(u) >= 0) bad++;
        }).catch(function () { if (must.indexOf(u) >= 0) bad++; }).then(function () { done++; label(b, t[1] + done + "/" + list.length); return next(); });
      }
      return Promise.all([next(), next(), next(), next()]).then(function () { if (bad > 3) throw new Error("bad " + bad); });
    }).then(function () {
      try { localStorage.setItem(KEY, b.dataset.cache + SET); } catch (e) {}
      label(b, t[2], true); b.title = t[4];
      setTimeout(function () { b.style.display = "none"; }, 4000);   /* v3: hide once saved */
    }).catch(function () {
      label(b, t[3]); b.title = t[3];
    }).then(function () { working = false; });
  }

  function place() {
    if (document.getElementById("q-offline")) return;
    var side = [].slice.call(document.querySelectorAll("aside .xs-side")).pop();
    if (!side) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "q-offline"; b.className = "side-link xs-side";
    var t = L(); b.title = t[4];
    if (saved()) { label(b, t[2], true); b.style.display = "none"; } else label(b, t[0]);
    b.addEventListener("click", function () { if (!working && !saved()) run(b); });
    side.parentNode.insertBefore(b, side.nextSibling);
  }

  /* After an app update, refresh the saved copy quietly the next time the app opens online. */
  function refresh() {
    if (!saved() || !navigator.onLine || !("caches" in window)) return;
    var b = document.getElementById("q-offline"), was = "";
    try { was = localStorage.getItem(KEY); } catch (e) {}
    if (b) caches.keys().then(function (keys) {
      var name = keys.filter(function (k) { return /^quran-/.test(k); }).sort().pop();
      if (name && name + SET !== was) setTimeout(function () { run(b); }, 8000);
    });
  }

  function start() {
    place();
    setInterval(place, 2000);
    setTimeout(refresh, 4000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
