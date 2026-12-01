/* GodAlone Quran — home page polish (added 2026-11-03).
   1) A colourful hero (soft colour glow + mosque skyline) with a time-of-day greeting.
   2) "Verse of the day" card: a hand-picked, uplifting verse that changes every day.
   Loaded before app.js. If this file is missing the home page looks exactly as before. */
(function () {
  "use strict";
  var R = window.React;
  if (!R) return;
  var h = R.createElement;

  /* ---------- hand-picked verses (Surah, Ayah) — short and uplifting; one per day, cycling ---------- */
  var LIST = [[2,152],[2,153],[2,156],[2,186],[2,201],[3,8],[3,139],[3,173],[7,56],[10,57],[10,62],[12,87],[13,28],[14,7],[15,49],
    [16,90],[16,97],[17,9],[18,10],[20,25],[20,46],[20,114],[21,87],[21,107],[23,118],[25,63],[29,69],[33,41],[33,42],[35,2],
    [39,53],[40,60],[41,34],[42,19],[49,13],[50,16],[51,56],[64,11],[65,3],[73,8],[93,3],[93,5],[94,5],[94,6]];

  function todayIndex() {
    var n = new Date();
    return Math.floor((n.getTime() - n.getTimezoneOffset() * 60000) / 86400000);
  }

  /* ---------- styles ---------- */
  var st = document.createElement("style");
  st.textContent =
    /* hero */
    "section.ws-card.paper-dots{position:relative;overflow:hidden;border:1px solid color-mix(in srgb,var(--gold) 55%,var(--line));padding-bottom:104px!important;" +
      "background:radial-gradient(90% 75% at 8% 0%,color-mix(in srgb,#14b8a6 24%,transparent),transparent 62%)," +
      "radial-gradient(80% 70% at 96% 6%,color-mix(in srgb,#f5b942 30%,transparent),transparent 62%)," +
      "radial-gradient(75% 60% at 50% 100%,color-mix(in srgb,#7c5cd6 20%,transparent),transparent 72%),var(--card)}" +
    "section.ws-card.paper-dots::after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:86px;background:url(\"hero-skyline.svg\") bottom center/auto 100% repeat-x;opacity:.8;pointer-events:none}" +
    "section.ws-card.paper-dots>*{position:relative;z-index:1}" +
    ".dark section.ws-card.paper-dots::after{filter:brightness(2.4) saturate(.8);opacity:.45}" +
    "section.ws-card.paper-dots div.hero-title{background:linear-gradient(90deg,#1d4ed8 0%,#0f766e 55%,#b4801a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}" +
    ".dark section.ws-card.paper-dots div.hero-title{background:linear-gradient(90deg,#a9c0ff 0%,#5eead4 55%,#f7d77a 100%);-webkit-background-clip:text;background-clip:text}" +
    /* greeting */
    ".ga-greet{display:inline-flex;align-items:center;gap:8px;margin:0 auto 14px;padding:6px 14px;border-radius:999px;font-size:13px;font-weight:600;color:var(--ink);background:color-mix(in srgb,var(--gold) 14%,var(--card));border:1px solid color-mix(in srgb,var(--gold) 50%,transparent)}" +
    ".ga-greet svg{color:var(--gold);flex:none}.ga-greet b{font-weight:700}" +
    ".ga-greet .ga-fri{color:var(--emerald,#0f766e);font-weight:700}" +
    /* verse of the day */
    ".ga-votd{position:relative;overflow:hidden;margin-top:20px;border-radius:26px;padding:24px 22px 20px;text-align:center;color:var(--ink);border:1px solid color-mix(in srgb,var(--gold) 55%,var(--line));box-shadow:var(--shadow);" +
      "background:linear-gradient(135deg,color-mix(in srgb,#0f9d8f 20%,var(--card)) 0%,var(--card) 48%,color-mix(in srgb,#f5b942 24%,var(--card)) 100%)}" +
    ".ga-votd::before{content:\"\";position:absolute;inset:0;background:var(--pattern);opacity:.9;pointer-events:none}" +
    ".ga-votd>*{position:relative}" +
    ".ga-votd-top{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 12px;margin-bottom:14px}" +
    ".ga-votd-pill{display:inline-block;padding:5px 14px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#4a3406;background:linear-gradient(135deg,#ffe9a3,#e8b730)}" +
    ".ga-votd-date{font-size:12.5px;color:var(--muted)}" +
    ".ga-votd-ar{font-size:clamp(27px,4.6vw,38px);line-height:2.05;color:var(--ink);margin:4px 0 6px}" +
    ".ga-votd-tr p{margin:6px auto 0;max-width:640px;line-height:1.7;color:var(--ink-soft)}" +
    ".ga-votd-ref{display:inline-block;margin-top:12px;padding:4px 14px;border-radius:999px;font-size:13px;font-weight:700;color:var(--accent);background:color-mix(in srgb,var(--accent) 9%,transparent)}" +
    ".ga-votd-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:16px}" +
    ".ga-vbtn{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:999px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer;color:var(--ink);background:color-mix(in srgb,var(--card) 80%,transparent);border:1px solid color-mix(in srgb,var(--gold) 55%,var(--line));transition:background .15s,transform .15s}" +
    ".ga-vbtn:hover{background:color-mix(in srgb,var(--gold) 20%,var(--card));transform:translateY(-1px)}" +
    ".ga-vbtn.main{background:var(--accent);color:#fff;border-color:transparent}.ga-vbtn.main:hover{background:var(--accent-deep,var(--accent));filter:brightness(1.08)}" +
    "@media (max-width:520px){.ga-votd{padding:20px 16px 18px;border-radius:22px}.ga-vbtn{padding:0 12px;font-size:13px}}" +
    "@media (prefers-reduced-motion:reduce){.ga-vbtn{transition:none}}";
  (document.head || document.documentElement).appendChild(st);

  /* ---------- small icons ---------- */
  function svg(children, size) {
    return h("svg", { width: size || 16, height: size || 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, children);
  }
  var ICON = {
    sun: function () { return svg([h("circle", { key: 1, cx: 12, cy: 12, r: 4 }), h("path", { key: 2, d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" })]); },
    dawn: function () { return svg([h("path", { key: 1, d: "M17 18a5 5 0 0 0-10 0" }), h("path", { key: 2, d: "M12 2v7M8.5 5.5L12 2l3.5 3.5M2 18h20" })]); },
    sunset: function () { return svg([h("path", { key: 1, d: "M17 18a5 5 0 0 0-10 0" }), h("path", { key: 2, d: "M12 9V2M8.5 5.5L12 9l3.5-3.5M2 18h20M4.2 12.2l1.4 1.4M19.8 12.2l-1.4 1.4" })]); },
    moon: function () { return svg(h("path", { d: "M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" })); },
    play: function () { return svg(h("path", { d: "M5 3l14 9-14 9V3z", fill: "currentColor" }), 14); },
    share: function () { return svg([h("circle", { key: 1, cx: 18, cy: 5, r: 3 }), h("circle", { key: 2, cx: 6, cy: 12, r: 3 }), h("circle", { key: 3, cx: 18, cy: 19, r: 3 }), h("path", { key: 4, d: "M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" })], 14); },
    copy: function () { return svg([h("rect", { key: 1, x: 9, y: 9, width: 12, height: 12, rx: 2 }), h("path", { key: 2, d: "M5 15V5a2 2 0 0 1 2-2h10" })], 14); },
    book: function () { return svg([h("path", { key: 1, d: "M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2V4z" }), h("path", { key: 2, d: "M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8V4z" })], 14); }
  };

  /* ---------- greeting ---------- */
  function gaName() {
    try {
      var u = window.firebase && firebase.apps && firebase.apps.length && firebase.auth().currentUser;
      if (!u || !u.displayName) return "";
      var f = String(u.displayName).trim().split(/\s+/)[0];
      if (f.length > 1 && f === f.toUpperCase() && f !== f.toLowerCase()) f = f.charAt(0) + f.slice(1).toLowerCase();
      return f ? ", " + f : "";
    } catch (e) { return ""; }
  }
  window.GAGreet = function () {
    var d = new Date(), hr = d.getHours(), fri = d.getDay() === 5, text, icon;
    if (hr >= 4 && hr < 6) { text = "Blessed Fajr"; icon = ICON.dawn; }
    else if (hr >= 6 && hr < 12) { text = "Good morning"; icon = ICON.sun; }
    else if (hr >= 12 && hr < 16) { text = "Peaceful afternoon"; icon = ICON.sun; }
    else if (hr >= 16 && hr < 19) { text = "Blessed evening"; icon = ICON.sunset; }
    else { text = "Peaceful night"; icon = ICON.moon; }
    return h("div", { className: "ga-greet", role: "note" },
      icon(),
      h("span", null, h("b", null, "Assalamu alaikum" + gaName()), " · " + text),
      fri ? h("span", { className: "ga-fri" }, "· Jumu‘ah Mubarak") : null);
  };

  /* ---------- Verse of the day ---------- */
  function clean(t) { return String(t || "").replace(/\*/g, "").trim(); }

  window.GAVotd = function (p) {
    var vs = p.verses || [], L = p.langs || {};
    var sv = LIST[todayIndex() % LIST.length];
    var v = R.useMemo(function () {
      for (var i = 0; i < vs.length; i++) { if (Number(vs[i].Surah) === sv[0] && Number(vs[i].Ayah) === sv[1]) return vs[i]; }
      return null;
    }, [vs.length]);
    if (!v) return null;
    var name = p.surahs && p.surahs[sv[0] - 1] ? String(p.surahs[sv[0] - 1].en).replace(/\s*\(.*\)$/, "") : "";
    var tr = [];
    if (L.en && v.English) tr.push(h("p", { key: "en" }, clean(v.English)));
    if (L.ta && v.Tamil) tr.push(h("p", { key: "ta", className: "font-tamil" }, clean(v.Tamil)));
    if (L.hi && v.Hindi) tr.push(h("p", { key: "hi", className: "font-hindi" }, clean(v.Hindi)));
    if (!tr.length && v.English) tr.push(h("p", { key: "en" }, clean(v.English)));
    var dateStr = "";
    try { dateStr = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }); } catch (e) {}
    function open() { p.onOpen(sv[0], sv[1]); }
    function listen() { p.onOpen(sv[0], sv[1]); setTimeout(function () { p.onPlay(sv[0], sv[1]); }, 900); }
    return h("section", { className: "ga-votd", "data-n": sv[0], "aria-label": "Verse of the day" },
      h("div", { className: "ga-votd-top" },
        h("span", { className: "ga-votd-pill" }, "Verse of the day"),
        dateStr ? h("span", { className: "ga-votd-date" }, dateStr) : null),
      h("div", { className: "ga-votd-ar font-arabic", dir: "rtl", lang: "ar" }, v.Arabic),
      h("div", { className: "ga-votd-tr" }, tr),
      h("div", { className: "ga-votd-ref" }, (name ? name + " · " : "") + sv[0] + ":" + sv[1]),
      h("div", { className: "ga-votd-actions" },
        h("button", { type: "button", className: "ga-vbtn main", onClick: listen }, ICON.play(), "Listen"),
        h("button", { type: "button", className: "ga-vbtn", onClick: open }, ICON.book(), "Read in context"),
        h("button", { type: "button", className: "ga-vbtn", onClick: function () { p.onShare(v); } }, ICON.share(), "Share"),
        h("button", { type: "button", className: "ga-vbtn", onClick: function () { p.onCopy(v); } }, ICON.copy(), "Copy")));
  };
})();
