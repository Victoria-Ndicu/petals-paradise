const IMAGE_CACHE = "petals-paradise-images-v1";
const IMAGE_CACHE_PREFIX = "petals-paradise-images-";
const MAX_CACHED_IMAGES = 100;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(IMAGE_CACHE_PREFIX) && key !== IMAGE_CACHE)
          .map((key) => caches.delete(key)),
      ),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.destination !== "image") return;

  event.respondWith((async () => {
    const cache = await caches.open(IMAGE_CACHE);
    const cached = await cache.match(request);
    const refresh = fetch(request).then(async (response) => {
      if (response.ok || response.type === "opaque") {
        try {
          await cache.put(request, response.clone());
          const keys = await cache.keys();
          if (keys.length > MAX_CACHED_IMAGES) {
            await cache.delete(keys[0]);
          }
        } catch (error) {
          console.warn("Could not store an image in the browser cache:", error);
        }
      }
      return response;
    });

    if (cached) {
      event.waitUntil(refresh.catch((error) => {
        console.warn("Could not refresh a cached image:", error);
      }));
      return cached;
    }

    return refresh;
  })());
});
