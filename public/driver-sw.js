const CACHE_NAME = "logiran-driver-v1";
const DRIVER_SCOPE = "/LOGIRAN/driver/";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll([
    DRIVER_SCOPE,
    DRIVER_SCOPE + "index.html",
  ])));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("logiran-driver-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(DRIVER_SCOPE)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" })).then((response) => {
        if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(DRIVER_SCOPE + "index.html", response.clone()));
        return response;
      }).catch(() => caches.match(DRIVER_SCOPE + "index.html"))
    );
    return;
  }

  event.respondWith(
    fetch(request).then((response) => {
      if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request))
  );
});
