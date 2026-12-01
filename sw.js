/* Quran (godalone.in/quran) service worker — app-shell caching for an installable PWA.
   Lives in the /quran/ subfolder, so all paths are relative and scope is /quran/.
     • .php and non-GET  → never intercepted (Quiz/AI/TTS always hit the live server)
     • navigations (HTML) → network-first, fall back to cached shell when offline
     • static assets      → stale-while-revalidate
*/
const VERSION = "quran-godalone-v41";
const SHELL = [
  "./", "index.html", "manifest.webmanifest",
  "fonts/uthmanic-hafs.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL).catch(() => {})));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;                     // POST (ask-proxy) → network only
  const url = new URL(req.url);
  if (url.pathname.endsWith(".php")) return;            // tts-proxy / ask-proxy → network only
  if (url.pathname.endsWith(".xlsx")) return;           // quran-data.xlsx → always fresh (translations update)
  // quran-data.json → network-first, so new translations show at once (not an old saved copy)
  if (url.pathname.endsWith("quran-data.json")) {
    e.respondWith((async () => {
      try {
        const net = await fetch(req, { cache: "no-cache" });
        if (net && net.ok) { caches.open(VERSION).then((c) => c.put(req, net.clone())).catch(() => {}); }
        return net;
      } catch (err) {
        return (await caches.match(req)) || Response.error();
      }
    })());
    return;
  }

  if (req.mode === "navigate") {                        // HTML: network-first
    e.respondWith((async () => {
      try {
        const net = await fetch(req.url, { cache: "no-cache", credentials: "same-origin" });
        caches.open(VERSION).then((c) => c.put("./", net.clone())).catch(() => {});
        return net;
      } catch (err) {
        return (await caches.match(req)) || (await caches.match("./")) || Response.error();
      }
    })());
    return;
  }

  // Don't cache big audio streams
  if (url.pathname.match(/\.(mp3|ogg|wav)$/) || url.hostname.indexOf("cdn.islamic.network") !== -1) return;

  e.respondWith((async () => {                          // static: stale-while-revalidate
    const cached = await caches.match(req);
    const fetchP = fetch(req).then((res) => {
      if (res && res.status === 200 && (url.origin === location.origin || res.type === "opaque")) {
        caches.open(VERSION).then((c) => c.put(req, res.clone())).catch(() => {});
      }
      return res;
    }).catch(() => null);
    return cached || (await fetchP) || Response.error();
  })());
});

/* ---- Daily verse notification (added 24-11-2026) ----
   The server sends an empty push; we ask daily-verse.php for today's verse. */
function dvHex(buf) {
  return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
}
self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    let d = null;
    try {
      const sub = await self.registration.pushManager.getSubscription();
      let id = "";
      if (sub) id = dvHex(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(sub.endpoint))).slice(0, 20);
      const tz = -new Date().getTimezoneOffset();
      const r = await fetch("daily-verse.php?a=today&e=" + id + "&tz=" + tz, { cache: "no-store" });
      if (r.ok) d = await r.json();
    } catch (err) {}
    if (!d || !d.title) d = { title: "Verse of the day", body: "Open the Quran to read today's verse.", url: "./", tag: "daily-verse" };
    const m = String(d.url || "").match(/#\/(\d+)\/(\d+)/);
    await self.registration.showNotification(d.title, {
      body: d.body, tag: d.tag || "daily-verse", renotify: true,
      icon: "icons/icon-192.png", badge: "icons/icon-192.png",
      data: { url: d.url || "./", s: m ? +m[1] : 0, a: m ? +m[2] : 0 }
    });
  })());
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const data = e.notification.data || {};
  const url = new URL(data.url || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (c.url.indexOf(self.registration.scope) === 0) {
        try { await c.focus(); } catch (x) {}
        if (data.s && data.a) c.postMessage({ type: "open-verse", s: data.s, a: data.a });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
