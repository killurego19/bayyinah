/* Quiet verse cards (17 Nov 2026): the small icons on each verse (listen, explain,
   bookmark, copy, share) stay hidden until the reader taps the verse or hovers with a mouse.
   A bookmarked verse keeps its bookmark icon visible. Remove this file's <script> tag to undo. */
(function () {
  "use strict";
  var css = ".vq-card .vq-tools>.icon-btn{opacity:0;pointer-events:none;transition:opacity .2s ease}" +
    ".vq-card .vq-tools>.icon-btn.bm-on{opacity:1;pointer-events:auto}" +
    ".vq-card.vq-open .vq-tools>.icon-btn,.vq-card .vq-tools:focus-within>.icon-btn{opacity:1;pointer-events:auto}" +
    "@media (hover:hover){.vq-card:hover .vq-tools>.icon-btn{opacity:1;pointer-events:auto}}" +
    ".vq-card{cursor:default}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function mark() {
    var btns = document.querySelectorAll('main .icon-btn[title="Share"]');
    for (var i = 0; i < btns.length; i++) {
      var bar = btns[i].parentElement; if (!bar || bar.classList.contains("vq-tools")) continue;
      var card = bar.closest(".ws-card"); if (!card) continue;
      bar.classList.add("vq-tools"); card.classList.add("vq-card");
    }
  }
  var pending = false;
  new MutationObserver(function () {
    if (pending) return; pending = true;
    requestAnimationFrame(function () { pending = false; mark(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", mark); mark();

  document.addEventListener("click", function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    if (t.closest(".vq-tools")) return;               // a toolbar button was used
    var card = t.closest(".vq-card");
    var open = document.querySelectorAll(".vq-card.vq-open");
    for (var i = 0; i < open.length; i++) if (open[i] !== card) open[i].classList.remove("vq-open");
    if (card) card.classList.toggle("vq-open");
  });
})();
