const CACHE_NAME = "logiran-shell-v5";
const APP_PREFIX = "/LOGIRAN/";
const DRIVER_ENTRY_PATHS = new Set([APP_PREFIX, APP_PREFIX + "index.html"]);
const DRIVER_ASSET_PREFIX = APP_PREFIX + "assets/";
const DRIVER_STATIC_ASSETS = new Set([
  APP_PREFIX + "manifest.webmanifest",
  APP_PREFIX + "icon.svg",
]);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll([
    APP_PREFIX,
    APP_PREFIX + "index.html",
    ...DRIVER_STATIC_ASSETS,
  ])));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("logiran-shell-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(APP_PREFIX)
  ) return;

  const isDriverEntry = DRIVER_ENTRY_PATHS.has(url.pathname);
  const isDriverAsset =
    url.pathname.startsWith(DRIVER_ASSET_PREFIX) ||
    DRIVER_STATIC_ASSETS.has(url.pathname);

  // The driver worker must never intercept the separate admin preview or its assets.
  if (!isDriverEntry && !isDriverAsset) return;

  if (request.mode === "navigate" && isDriverEntry) {
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" })).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(APP_PREFIX + "index.html", copy));
        }
        return response;
      }).catch(() => caches.match(APP_PREFIX + "index.html"))
    );
    return;
  }

  if (request.mode === "navigate") return;

  // Always prefer the current driver build; use cache only as an offline fallback.
  event.respondWith(
    fetch(new Request(request, { cache: "no-store" })).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request))
  );
});
