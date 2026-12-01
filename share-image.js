/* Share a verse as a beautiful image (18 Nov 2026).
   Tapping "Share" on a verse (or on the Verse of the day) opens a preview of a navy + gold
   verse card (1080x1350, good for WhatsApp Status / Instagram) with: Share image, Save image,
   Share as text (the old behaviour). Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var W = 1080, H = 1350, bypass = false, data = null, loading = null;

  function getData() {
    if (data) return Promise.resolve(data);
    if (!loading) loading = fetch("quran-data.json").then(function (r) { return r.json(); }).then(function (d) {
      data = {}; for (var i = 0; i < d.length; i++) data[d[i].Surah + ":" + d[i].Ayah] = d[i]; return data;
    });
    return loading;
  }
  function langs() { try { return JSON.parse(localStorage.getItem("quranLangs")) || {}; } catch (e) { return {}; } }
  function site() {
    var h = location.hostname.replace(/^www\./, "").replace(/^quran\./, "");
    return h || "godalone.in";
  }
  function surahName(s) {
    try { if (typeof surahs !== "undefined" && surahs[s - 1]) return String(surahs[s - 1].en).replace(/\s*\(.*\)$/, ""); } catch (e) {}
    return "Sura " + s;
  }
  function clean(t) { return String(t || "").replace(/\*/g, "").replace(/\s+/g, " ").trim(); }

  /* ---------- drawing ---------- */
  function wrap(ctx, text, maxW) {
    var words = text.split(" "), lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }
  function star(ctx, x, y, r, stroke, fill) {
    ctx.save(); ctx.translate(x, y);
    for (var k = 0; k < 2; k++) {
      ctx.save(); ctx.rotate(k * Math.PI / 4);
      ctx.beginPath(); ctx.rect(-r * .7, -r * .7, r * 1.4, r * 1.4);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.strokeStyle = stroke; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  var FONT = { en: "Inter, sans-serif", ta: "'Noto Sans Tamil', sans-serif", hi: "'Noto Sans Devanagari', sans-serif" };

  function draw(v, arabic, trans) {
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0e1a3f"); g.addColorStop(.55, "#14275c"); g.addColorStop(1, "#0a1430");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W / 2, 120, 20, W / 2, 120, 700);
    rg.addColorStop(0, "rgba(212,175,55,.20)"); rg.addColorStop(1, "rgba(212,175,55,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    ctx.lineWidth = 1.2;
    for (var yy = 60; yy < H; yy += 120) for (var xx = 60; xx < W; xx += 120) star(ctx, xx, yy, 16, "rgba(212,175,55,.07)");
    var gold = "#d9b54a";
    ctx.strokeStyle = gold; ctx.lineWidth = 3; rrect(ctx, 36, 36, W - 72, H - 72, 26); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.globalAlpha = .7; rrect(ctx, 50, 50, W - 100, H - 100, 20); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.lineWidth = 2.4; star(ctx, W / 2, 112, 22, gold, "rgba(217,181,74,.18)");
    ctx.fillStyle = gold; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = "600 30px Marcellus, Inter, serif";
    ctx.fillText("QURAN  " + v.Surah + ":" + v.Ayah, W / 2, 188);

    var top = 240, bottom = H - 190, maxW = 860;
    var aSize = 64, tSize = 36, layout;
    function measure() {
      var blocks = [], h = 0;
      ctx.direction = "rtl"; ctx.font = aSize + "px UthmanicHafs, 'Scheherazade New', serif";
      var al = wrap(ctx, arabic, maxW); blocks.push({ k: "ar", lines: al, lh: aSize * 1.75 }); h += al.length * aSize * 1.75;
      ctx.direction = "ltr";
      for (var i = 0; i < trans.length; i++) {
        var sz = trans[i].lang === "en" ? tSize : tSize * .92;
        ctx.font = sz + "px " + FONT[trans[i].lang];
        var tl = wrap(ctx, trans[i].text, maxW); h += 56; blocks.push({ k: trans[i].lang, lines: tl, lh: sz * 1.5, sz: sz }); h += tl.length * sz * 1.5;
      }
      return { blocks: blocks, h: h };
    }
    layout = measure();
    while (layout.h > bottom - top && aSize > 26) { aSize *= .93; tSize = Math.max(18, tSize * .93); layout = measure(); }
    var y = top + Math.max(0, (bottom - top - layout.h) / 2);
    for (var b = 0; b < layout.blocks.length; b++) {
      var bl = layout.blocks[b];
      if (bl.k === "ar") {
        ctx.direction = "rtl"; ctx.fillStyle = "#f7eed2"; ctx.font = aSize + "px UthmanicHafs, 'Scheherazade New', serif";
      } else {
        ctx.direction = "ltr";
        ctx.fillStyle = gold; ctx.font = "26px serif"; ctx.fillText("✦", W / 2, y + 36); y += 56;
        ctx.fillStyle = "#e6ebf7"; ctx.font = bl.sz + "px " + FONT[bl.k];
      }
      for (var l = 0; l < bl.lines.length; l++) {
        if (y + bl.lh > bottom + 30) { break; }
        ctx.fillText(bl.lines[l], W / 2, y + bl.lh * .72); y += bl.lh;
      }
    }
    ctx.direction = "ltr";
    ctx.fillStyle = "rgba(230,235,247,.75)"; ctx.font = "500 26px Inter, sans-serif";
    ctx.fillText("Quran — The Final Scripture", W / 2, H - 128);
    ctx.fillStyle = gold; ctx.font = "700 34px Inter, sans-serif";
    ctx.fillText(site(), W / 2, H - 82);
    return c;
  }

  /* ---------- preview sheet ---------- */
  var css =
    "#si-wrap{position:fixed;inset:0;z-index:9500;background:rgba(8,12,28,.72);display:flex;align-items:center;justify-content:center;padding:16px;animation:siIn .18s ease both}" +
    "@keyframes siIn{from{opacity:0}to{opacity:1}}" +
    "#si-box{background:var(--bg-soft);color:var(--ink);border-radius:20px;box-shadow:var(--shadow-lg);padding:16px;width:min(440px,100%);max-height:96vh;overflow:auto;text-align:center}" +
    "#si-box img{width:100%;max-height:62vh;object-fit:contain;border-radius:12px;display:block;margin:0 auto 12px;background:#0e1a3f}" +
    "#si-box .si-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}" +
    "#si-box button{border:none;border-radius:999px;padding:10px 16px;font:700 14px Inter,sans-serif;cursor:pointer}" +
    "#si-box .si-main{background:var(--accent);color:var(--bg-soft)}" +
    "#si-box .si-sec{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent)}" +
    "#si-box .si-x{background:none;color:var(--muted);font-weight:600}" +
    "#si-box .si-wait{padding:40px 0;color:var(--muted);font:600 14px Inter,sans-serif}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function closeSheet() { var w = document.getElementById("si-wrap"); if (w) w.remove(); }

  function open(btn, s, a, domArabic) {
    closeSheet();
    var wrapEl = document.createElement("div"); wrapEl.id = "si-wrap";
    wrapEl.innerHTML = '<div id="si-box" role="dialog" aria-label="Share verse"><div class="si-wait">Preparing image…</div></div>';
    document.body.appendChild(wrapEl);
    wrapEl.addEventListener("click", function (e) { if (e.target === wrapEl) closeSheet(); });
    var fontsReady = Promise.all([
      "64px UthmanicHafs", "36px Inter", "700 34px Inter", "30px Marcellus", "36px 'Noto Sans Tamil'", "36px 'Noto Sans Devanagari'"
    ].map(function (f) { return document.fonts ? document.fonts.load(f, "اللهabcஅअ").catch(function () {}) : null; }));
    Promise.all([getData(), fontsReady]).then(function (r) {
      var v = r[0][s + ":" + a]; if (!v) { closeSheet(); bypass = true; btn.click(); return; }
      var L = langs(), h = site(), order = /kadavulmattum/.test(h) ? ["ta", "en", "hi"] : /ekkhuda/.test(h) ? ["hi", "en", "ta"] : ["en", "ta", "hi"];
      var key = { en: "English", ta: "Tamil", hi: "Hindi" }, trans = [];
      for (var i = 0; i < order.length && trans.length < 2; i++) if (L[order[i]] && v[key[order[i]]]) trans.push({ lang: order[i], text: clean(v[key[order[i]]]) });
      if (!trans.length && v.English) trans.push({ lang: "en", text: clean(v.English) });
      var canvas = draw(v, clean(domArabic || v.Arabic), trans);
      canvas.toBlob(function (blob) {
        if (!document.getElementById("si-wrap")) return;
        var name = "quran-" + s + "-" + a + ".png", file = new File([blob], name, { type: "image/png" }), url = URL.createObjectURL(blob);
        var canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
        var box = document.getElementById("si-box");
        box.innerHTML = '<img alt="Verse ' + s + ":" + a + ' as an image" src="' + url + '"><div class="si-row">' +
          (canFiles ? '<button class="si-main" data-a="share">Share image</button>' : "") +
          '<button class="' + (canFiles ? "si-sec" : "si-main") + '" data-a="save">Save image</button>' +
          '<button class="si-sec" data-a="text">Share as text</button>' +
          '<button class="si-x" data-a="close">Close</button></div>';
        box.addEventListener("click", function (e) {
          var act = e.target && e.target.getAttribute && e.target.getAttribute("data-a"); if (!act) return;
          if (act === "share") navigator.share({ files: [file], text: "Quran " + s + ":" + a + " — " + location.origin + location.pathname }).catch(function () {});
          else if (act === "save") { var l = document.createElement("a"); l.href = url; l.download = name; document.body.appendChild(l); l.click(); l.remove(); }
          else if (act === "text") { closeSheet(); bypass = true; btn.click(); }
          else closeSheet();
        });
      }, "image/png");
    }).catch(function () { closeSheet(); bypass = true; btn.click(); });
  }

  document.addEventListener("click", function (ev) {
    if (bypass) { bypass = false; return; }
    var t = ev.target; if (!t || !t.closest) return;
    var btn = t.closest('main .icon-btn[title="Share"]'), card;
    if (btn) card = btn.closest(".ws-card");
    else {
      btn = t.closest(".ga-votd button");
      if (!btn || !/^\s*Share\s*$/.test(btn.textContent)) return;
      card = btn.closest(".ga-votd");
    }
    if (!card) return;
    var m = /(\d{1,3}):(\d{1,3})/.exec(card.innerText || card.textContent || ""); if (!m) return;
    ev.preventDefault(); ev.stopPropagation();
    var arEl = card.classList.contains("ws-card") ? card.querySelector(".font-arabic") : null;
    open(btn, +m[1], +m[2], arEl ? arEl.textContent : "");
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
})();
