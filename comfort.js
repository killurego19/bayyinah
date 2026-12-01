/* Wide page (18 Nov 2026): the text column is always wider on large screens (960px from 1200px wide).
   The "Aa" reading-comfort panel (sepia night / focus mode) was removed at the owner's request. */
(function () {
  "use strict";
  var st = document.createElement("style");
  st.textContent = "@media (min-width:1200px){main.max-w-3xl{max-width:960px!important}}";
  document.head.appendChild(st);
  try { localStorage.removeItem("quranComfort"); localStorage.removeItem("quranComfortForcedNight"); } catch (e) {}
})();
