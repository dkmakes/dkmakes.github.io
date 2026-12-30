// This page moved to /routine/deutsch/: remove the old offline copy.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => /^deutsch-a1-\d/.test(x)).map((x) => caches.delete(x)))).then(() => self.registration.unregister())));
