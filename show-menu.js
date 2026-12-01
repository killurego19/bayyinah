/* GodAlone Quran — "Show" menu + transliteration (added 2026-11-03).
   - Show menu (top bar): switches for Arabic, English, Tamil, Hindi, Word by word and Transliteration.
   - Transliteration is built from the app's own word-by-word data (data/wbw/N.json), so it follows the app's
     own verse numbering exactly (for example Sura 9 has 127 verses). Nothing is downloaded from outside.
   Loaded before app.js. If this file is missing the app works exactly as before. */
(function () {
  "use strict";
  var R = window.React;
  if (!R) return;
  var h = R.createElement;

  /* ---------- transliteration helpers (used by app.js) ---------- */
  function words(ws) {
    if (!ws || !ws.length) return "";
    var out = [];
    for (var i = 0; i < ws.length; i++) { var t = ws[i] && ws[i][1]; if (t) out.push(String(t)); }
    return out.join(" ");
  }
  window.GATL = {
    /* one verse: ws = the verse's word list from the word-by-word data */
    el: function (ws, isBasmalah, cls) {
      var t = words(ws);
      if (!t) return null;
      return h("p", { className: "ga-tl " + (cls || "") + (isBasmalah ? " text-center" : ""), dir: "ltr", lang: "en" }, t);
    },
    /* Reading view: list = verses, wbw = word data keyed by verse number */
    reading: function (list, wbw, cls) {
      var any = false;
      var kids = list.map(function (v) {
        var a = Number(v.Ayah), t = wbw ? words(wbw[String(a)]) : "";
        if (!t) return null;
        any = true;
        return h(R.Fragment, { key: v.Ayah },
          a > 0 ? h("sup", { className: "font-bold mr-0.5", style: { color: "var(--accent)" } }, a) : null, t + " ");
      });
      return any ? h("p", { className: "ga-tl " + (cls || "") + " leading-loose m-0", dir: "ltr", lang: "en" }, kids) : null;
    }
  };

  /* ---------- styles ---------- */
  var st = document.createElement("style");
  st.textContent =
    ".ga-tl{margin:.7rem 0 0;font-style:italic;line-height:1.85;color:var(--accent);word-spacing:.06em}" +
    ".ga-tlw{font-size:12px;font-style:italic;line-height:1.2;margin:2px auto 0;max-width:110px;color:var(--accent);direction:ltr}" +
    ".ga-show-btn{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 12px 0 14px;border-radius:999px;border:1px solid var(--line-strong,var(--line));background:var(--card);color:var(--ink);font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s;flex:none}" +
    ".ga-show-btn:hover,.ga-show-btn.on{background:color-mix(in srgb,var(--accent) 10%,var(--card));border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}" +
    ".ga-show-n{min-width:19px;height:19px;padding:0 5px;border-radius:10px;background:var(--accent);color:#fff;font-size:11px;font-weight:700;display:inline-grid;place-items:center}" +
    ".ga-show-btn svg{transition:transform .2s}.ga-show-btn.on svg{transform:rotate(180deg)}" +
    ".ga-show-panel{position:fixed;z-index:120;width:min(340px,calc(100vw - 16px));max-height:calc(100vh - 84px);overflow:auto;border-radius:22px;padding:12px 8px 8px;background:color-mix(in srgb,var(--card) 94%,transparent);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid var(--line-strong,var(--line));box-shadow:0 22px 56px rgba(8,16,40,.30);color:var(--ink)}" +
    ".ga-sec{padding:8px 14px 4px;font-size:11px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--muted)}" +
    ".ga-row{display:flex;width:100%;align-items:center;justify-content:space-between;gap:14px;padding:10px 14px;border:0;background:none;border-radius:14px;text-align:left;cursor:pointer;color:var(--ink);font-family:inherit}" +
    ".ga-row:hover,.ga-row:focus-visible{background:color-mix(in srgb,var(--accent) 8%,transparent);outline:none}" +
    ".ga-row b{display:block;font-weight:600;font-size:16px;line-height:1.25}" +
    ".ga-row small{display:block;font-size:12.5px;line-height:1.35;color:var(--muted);margin-top:2px}" +
    ".ga-sw{flex:none;position:relative;width:50px;height:30px;border-radius:15px;background:color-mix(in srgb,var(--muted) 38%,transparent);transition:background .2s}" +
    ".ga-sw.on{background:var(--accent)}" +
    ".ga-knob{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.32);transition:transform .2s}" +
    ".ga-sw.on .ga-knob{transform:translateX(20px)}" +
    ".ga-foot{padding:8px 14px 6px;font-size:11.5px;line-height:1.4;color:var(--muted)}" +
    "@media (max-width:420px){.ga-show-btn{padding:0 10px;gap:5px}.ga-show-lbl{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.ga-sw,.ga-knob,.ga-show-btn svg{transition:none}}";
  (document.head || document.documentElement).appendChild(st);

  /* ---------- the Show menu ---------- */
  function Row(label, sub, on, onClick, cls) {
    return h("button", { type: "button", role: "switch", "aria-checked": !!on, className: "ga-row", onClick: onClick },
      h("span", null, h("b", { className: cls || "" }, label), sub ? h("small", null, sub) : null),
      h("span", { className: "ga-sw" + (on ? " on" : "") }, h("span", { className: "ga-knob" })));
  }

  function GAShow(props) {
    var langs = props.langs || {}, setLangs = props.setLangs, mode = props.mode, setMode = props.setMode;
    var s = R.useState(false), open = s[0], setOpen = s[1];
    var p = R.useState({ top: 60, left: 8 }), pos = p[0], setPos = p[1];
    var btn = R.useRef(null), panel = R.useRef(null);

    R.useEffect(function () {
      if (!open) return;
      function onDown(e) {
        if (panel.current && panel.current.contains(e.target)) return;
        if (btn.current && btn.current.contains(e.target)) return;
        setOpen(false);
      }
      function onKey(e) { if (e.key === "Escape") setOpen(false); }
      function close() { setOpen(false); }
      document.addEventListener("mousedown", onDown);
      document.addEventListener("touchstart", onDown, { passive: true });
      document.addEventListener("keydown", onKey);
      window.addEventListener("resize", close);
      return function () {
        document.removeEventListener("mousedown", onDown);
        document.removeEventListener("touchstart", onDown);
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", close);
      };
    }, [open]);

    function toggle() {
      if (!open && btn.current) {
        var r = btn.current.getBoundingClientRect();
        var W = Math.min(340, window.innerWidth - 16);                       /* keep the menu fully on screen */
        var left = Math.max(8, Math.min(r.right - W, window.innerWidth - W - 8));
        setPos({ top: Math.round(r.bottom + 8), left: Math.round(left) });
      }
      setOpen(!open);
    }
    function flip(k) {
      return function () {
        setLangs(function (x) { var n = {}; for (var q in x) n[q] = x[q]; n[k] = !x[k]; return n; });
      };
    }
    function flipWord() {
      var nm = mode === "word" ? "verse" : "word";
      setMode(nm);
      try { localStorage.setItem("quranMode", nm); } catch (e) {}
    }

    var count = 0;
    ["ar", "en", "ta", "hi", "tr"].forEach(function (k) { if (langs[k]) count++; });
    if (mode === "word") count++;

    return h(R.Fragment, null,
      h("button", { ref: btn, type: "button", className: "ga-show-btn" + (open ? " on" : ""), onClick: toggle, "aria-haspopup": "dialog", "aria-expanded": open, title: "Choose what to show with each verse" },
        h("span", { className: "ga-show-lbl" }, "Show"),
        h("span", { className: "ga-show-n" }, count),
        h("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, h("path", { d: "M6 9l6 6 6-6" }))),
      open ? h("div", { ref: panel, className: "ga-show-panel", role: "dialog", "aria-label": "Show with each verse", style: { top: pos.top, left: pos.left } },
        h("div", { className: "ga-sec" }, "With each verse"),
        Row("Arabic", null, langs.ar, flip("ar")),
        Row("Word by word", "Each Arabic word over its meaning", mode === "word", flipWord),
        Row("Transliteration", "Read the Arabic in Latin letters", langs.tr, flip("tr")),
        h("div", { className: "ga-sec" }, "Translations"),
        Row("English", null, langs.en, flip("en")),
        Row("தமிழ் · Tamil", null, langs.ta, flip("ta"), "font-tamil"),
        Row("हिन्दी · Hindi", null, langs.hi, flip("hi"), "font-hindi"),
        h("div", { className: "ga-foot" }, "Your choices are remembered on this device.")) : null);
  }
  window.GAShow = GAShow;
})();
