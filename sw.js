const CACHE_NAME = "horihori-craft-v17";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=17",
  "./manifest.json",
  "./icon.svg",
  "./js/data.js?v=17",
  "./js/format.js?v=17",
  "./js/sprites.js?v=17",
  "./js/sound.js?v=17",
  "./js/state.js?v=17",
  "./js/render.js?v=17",
  "./js/engine.js?v=17",
  "./js/ui.js?v=17"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") {
    return;
  }
  event.respondWith(
    fetch(event.request, { cache: "no-cache" }).then(function (response) {
      if (response && response.status === 200 && response.type === "basic") {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request);
    })
  );
});
