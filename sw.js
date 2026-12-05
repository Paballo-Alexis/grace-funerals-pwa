// sw.js
// Service worker for Grace Funeral Service PWA (offline shell & asset caching).

const CACHE_NAME = "grace-funerals-v2";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./login.html",
  "./about.html",
  "./media.html",
  "./manifest.webmanifest",
  "./assets/css/tokens.css",
  "./assets/js/config.js",
  "./assets/js/pwa-queue.js",
  "./assets/js/sms-helper.js",
  "./assets/js/auth-guard.js",
  "./assets/js/barcode-scanner.js",
  "./assets/js/thermal-print.js",
  "./assets/media/brand-logo-primary.png",
  "./assets/media/floral-backdrop.webp",
  "./assets/media/hero-family-support-deskstop.webp",
  "./assets/media/login-chapel-backdrop.webp",
  "./assets/media/about-parlour-exterior.webp",
  "./assets/media/pkg-dignity-essential-card.webp",
  "./assets/media/pkg-family-sanctuary-card.webp",
  "./assets/media/pkg-complete-legacy-card.webp",
  "./client/dashboard.html",
  "./client/documents.html",
  "./client/appointments.html",
  "./staff/dashboard.html",
  "./staff/registry.html",
  "./staff/ledger.html",
  "./staff/claims.html",
  "./staff/documents-review.html",
  "./staff/admin.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== "basic") {
            return response;
          }
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
