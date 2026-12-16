const cacheName = "take-v5";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./play.js",
          "./pieces.js",
          "./puzzles.js",
          "./extra.js",
          "./pack.js",
          "./style.css",
          "./icon.png",
          "./small.png",
          "./manifest.webmanifest",
        ]),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("take-") && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  );
self.onfetch = (e) => {
  if (e.request.method === "GET")
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
};
