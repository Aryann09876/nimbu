const CACHE = "nimbu-v6";
const CORE = [
  "index.html",
  "welcome.html",
  "nimbu.html",
  "kitto-ai.html",
  "debate.html",
  "check.html",
  "diag.html",
  "style.css",
  "debate.css",
  "kitto-widget.css",
  "data.js",
  "tools-extra.js",
  "app.js",
  "features.js",
  "pro.js",
  "appmode.js",
  "debate-config.js",
  "debate.js",
  "supabase.js",
  "profile.js",
  "install.js",
  "kitto-widget.js",
  "tools.js",
  "tools.json",
  "manifest.json",
  "icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(CORE.map(url => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);

    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok && response.type === "basic") {
        try {
          await cache.put(request, response.clone());
        } catch (error) {
          // A cache quota or opaque-response issue must not break the request.
          console.warn("NIMBU cache update skipped:", error);
        }
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;

      if (request.mode === "navigate") {
        const appShell = await cache.match("nimbu.html");
        if (appShell) return appShell;
      }

      throw error;
    }
  })());
});
