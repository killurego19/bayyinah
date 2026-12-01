/* Ask Bayyinah beacon + small-screen layout fix (18 Nov 2026).
   1) Layout: at large text sizes (XL/XXL) long Tamil/Hindi/English words and the 7 verse icons
      made the page wider than a phone screen, which pushed the floating button off the frame.
      Translations now wrap, the icon row wraps/shrinks on phones, and the page never scrolls sideways.
   2) The floating "Ask Bayyinah" button becomes a glowing beacon: ivory-gold orb (day) / deep navy
      orb (night), a slowly turning gold light ring, a soft pulse, and an "Ask Bayyinah" label on
      hover (computer). Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var css =
    /* ---- layout safety ---- */
    "html,body{overflow-x:clip}" +
    "main p:not(.font-arabic):not([dir='rtl']),main .nt-show,main h2,main h3{overflow-wrap:anywhere}" +
    "main .ws-card div:has(> .icon-btn[title='Share']){flex-wrap:wrap;justify-content:flex-end;row-gap:2px}" +
    "@media (max-width:480px){main .ws-card div:has(> .icon-btn[title='Share']) > .icon-btn{width:32px!important;height:32px!important}}" +

    /* ---- beacon ---- */
    ".fab-ask{right:max(22px,env(safe-area-inset-right))!important;bottom:calc(22px + env(safe-area-inset-bottom))!important;" +
    "width:70px!important;height:70px!important;border:2px solid #d4ad45!important;" +
    "background:radial-gradient(circle at 34% 28%,#ffffff 0%,#fbf4df 45%,#efdcab 100%)!important;" +
    "box-shadow:0 0 0 5px rgba(212,173,69,.16),0 12px 30px rgba(20,32,80,.28),0 0 22px rgba(212,173,69,.45),inset 0 -6px 14px rgba(180,140,40,.22)!important;" +
    "animation:bcnGlow 3.4s ease-in-out infinite;transition:transform .25s ease!important;overflow:visible!important}" +
    "html.dark .fab-ask{background:radial-gradient(circle at 34% 28%,#3a56b0 0%,#1a2b66 50%,#0b1433 100%)!important;" +
    "box-shadow:0 0 0 5px rgba(214,178,94,.14),0 12px 30px rgba(0,0,0,.55),0 0 26px rgba(214,178,94,.5),inset 0 -6px 16px rgba(0,0,0,.35)!important}" +
    ".fab-ask:hover{transform:scale(1.08)!important}" +
    ".fab-ask:active{transform:scale(.96)!important}" +
    ".fab-ask:focus-visible{outline:3px solid #d4ad45;outline-offset:6px}" +
    ".fab-ask canvas{position:relative;z-index:1;filter:drop-shadow(0 0 3px rgba(212,173,69,.55))}" +
    ".fab-ask::before{content:'';position:absolute;inset:-9px;border-radius:50%;pointer-events:none;" +
    "background:conic-gradient(from 0deg,rgba(231,201,106,0) 0deg,rgba(231,201,106,0) 220deg,rgba(255,226,140,.95) 320deg,rgba(231,201,106,0) 360deg);" +
    "-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));" +
    "mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));animation:bcnSpin 4.5s linear infinite}" +
    ".fab-ask::after{inset:-7px!important;border:2px solid rgba(231,201,106,.75)!important;animation:bcnPulse 2.6s ease-out infinite!important}" +
    "@keyframes bcnSpin{to{transform:rotate(360deg)}}" +
    "@keyframes bcnPulse{0%{transform:scale(.92);opacity:.9}80%,100%{transform:scale(1.55);opacity:0}}" +
    "@keyframes bcnGlow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.07)}}" +
    "@media (max-width:640px){.fab-ask{width:58px!important;height:58px!important;right:max(14px,env(safe-area-inset-right))!important;" +
    "bottom:calc(16px + env(safe-area-inset-bottom))!important}.fab-ask canvas{width:44px!important;height:44px!important}}" +
    "@media (prefers-reduced-motion:reduce){.fab-ask,.fab-ask::before,.fab-ask::after{animation:none!important}}" +
    "#bcn-tip{position:fixed;z-index:46;pointer-events:none;opacity:0;transform:translateX(8px);transition:opacity .2s ease,transform .2s ease;" +
    "background:linear-gradient(135deg,#14275c,#0e1a3f);color:#f3e6bf;border:1px solid rgba(212,173,69,.6);border-radius:999px;" +
    "padding:8px 14px;font:700 13px Inter,sans-serif;letter-spacing:.02em;box-shadow:0 8px 24px rgba(0,0,0,.25);white-space:nowrap}" +
    "#bcn-tip.on{opacity:1;transform:none}" +
    "#bcn-tip b{color:#e7c96a;font-weight:700}";
  var st = document.createElement("style"); st.id = "beacon-css"; st.textContent = css; document.head.appendChild(st);

  /* hover label (computer only) */
  var tip = null;
  function showTip(btn) {
    if (!window.matchMedia || !window.matchMedia("(hover:hover)").matches) return;
    if (!tip) { tip = document.createElement("div"); tip.id = "bcn-tip"; tip.setAttribute("aria-hidden", "true"); tip.innerHTML = "✦ Ask <b>Bayyinah</b> — AI Quran assistant"; document.body.appendChild(tip); }
    var r = btn.getBoundingClientRect();
    tip.style.right = (window.innerWidth - r.left + 14) + "px";
    tip.style.top = (r.top + r.height / 2 - 17) + "px";
    tip.classList.add("on");
  }
  function hideTip() { if (tip) tip.classList.remove("on"); }
  document.addEventListener("mouseover", function (e) { var b = e.target.closest && e.target.closest(".fab-ask"); if (b) showTip(b); });
  document.addEventListener("mouseout", function (e) { var b = e.target.closest && e.target.closest(".fab-ask"); if (b && !b.contains(e.relatedTarget)) hideTip(); });
  document.addEventListener("click", hideTip, true);
})();
