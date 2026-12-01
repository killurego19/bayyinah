/* Keep the screen on while the Quran app is open (Screen Wake Lock API). */
(function () {
  "use strict";
  if (!("wakeLock" in navigator)) return;
  var sentinel = null, pending = false;
  function acquire() {
    if (sentinel || pending || document.visibilityState !== "visible") return;
    pending = true;
    navigator.wakeLock.request("screen").then(function (s) {
      pending = false;
      sentinel = s;
      s.addEventListener("release", function () { if (sentinel === s) sentinel = null; });
    }, function () { pending = false; });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") acquire();
  });
  window.addEventListener("pageshow", acquire);
  window.addEventListener("focus", acquire);
  ["click", "touchstart", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, acquire, { passive: true });
  });
  acquire();
})();
