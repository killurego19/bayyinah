/* "My Reading" card (18 Nov 2026): Daily goal + Reading plan + Khatm journey together in one card,
   placed above Verse of the day. The 114-sura map folds away behind "Show journey".
   The three parts keep their own logic and saved data (daily-goal.js, the inline reading plan, khatm.js).
   Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var OPEN = "quranMyReadingOpen";
  var css =
    "#mr-card{margin-top:1.25rem;border-radius:1rem;background:var(--bg-soft);border:1px solid var(--line);box-shadow:var(--shadow);overflow:hidden}" +
    "#mr-card #dg-card,#mr-card #kh-card{margin:0!important;border:0!important;box-shadow:none!important;background:none!important;border-radius:0!important}" +
    "#mr-card #dg-card{padding:16px 20px 14px!important}" +
    "#mr-card .mr-plan:not(:empty),#mr-card .mr-kh:not(:empty){border-top:1px solid var(--line)}" +
    "#mr-card #qrp-section{margin:0!important}" +
    "#mr-card #qrp-section>*{margin:0!important;border:0!important;box-shadow:none!important;background:none!important;border-radius:0!important;padding:14px 20px!important}" +
    "#mr-card #kh-card{padding:14px 20px 2px!important}" +
    "#mr-card:not(.open) #kh-card .kh-top{margin-bottom:0!important}" +
    "#mr-card:not(.open) #kh-grid,#mr-card:not(.open) #kh-card .kh-s{display:none!important}" +
    "#mr-card .mr-tog{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:0;border:0;border-top:1px dashed var(--line);" +
    "background:none;color:var(--accent);font:600 13px Inter,sans-serif;cursor:pointer;padding:10px 12px 12px}" +
    "#mr-card .mr-tog:hover{background:color-mix(in srgb,var(--accent) 6%,transparent)}" +
    "#mr-card .mr-tog i{font-style:normal;display:inline-block;transition:transform .2s ease}" +
    "#mr-card.open .mr-tog i{transform:rotate(180deg)}" +
    "#mr-card .mr-kh:empty+.mr-tog{display:none}" +
    "#kh-grid button::after{content:attr(data-s);position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;" +
    "font:600 clamp(7px,1.45vw,12px)/1 Inter,sans-serif;letter-spacing:-.02em;color:var(--ink);opacity:.3}" +
    "#kh-grid button.full::after{color:#3a2a05;opacity:.55}" +
    "html.dark #kh-grid button.full::after{color:#2a1f05;opacity:.6}" +
"#mr-card .mr-tog{display:none!important}" +
"#mr-card #kh-card{padding-bottom:16px!important}";
  var st = document.createElement("style"); st.id = "mr-css"; st.textContent = css; document.head.appendChild(st);

  function isOpen() { try { return localStorage.getItem(OPEN) === "1"; } catch (e) { return false; } }
  function label(box) {
    var b = box.querySelector(".mr-tog"); if (!b) return;
    var o = box.classList.contains("open");
    b.innerHTML = (o ? "Hide journey map" : "Show journey map") + " <i>▾</i>";
    b.setAttribute("aria-expanded", o ? "true" : "false");
  }
  function ensure() {
    var votd = document.querySelector("main .ga-votd"), box = document.getElementById("mr-card");
    if (!votd) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement("section"); box.id = "mr-card"; box.setAttribute("aria-label", "My reading");
      box.innerHTML = '<div class="mr-goal"></div><div class="mr-plan"></div><div class="mr-kh"></div><button type="button" class="mr-tog"></button>';
      box.classList.add("open"); /* 19-11-2026: journey map always visible */
      box.querySelector(".mr-tog").addEventListener("click", function () {
        var o = !box.classList.contains("open"); box.classList.toggle("open", o);
        try { localStorage.setItem(OPEN, o ? "1" : "0"); } catch (e) {}
        label(box);
      });
      label(box);
    }
    if (box.nextElementSibling !== votd) votd.parentNode.insertBefore(box, votd);
    var put = function (el, sel) { if (!el) return; var s = box.querySelector(sel); if (s && el.parentNode !== s) s.appendChild(el); };
    put(document.getElementById("dg-card"), ".mr-goal");
    put(document.getElementById("qrp-section"), ".mr-plan");
    put(document.getElementById("kh-card"), ".mr-kh");
  }
  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(ensure, 120); }).observe(document.body, { childList: true, subtree: true });
  ensure();
})();
