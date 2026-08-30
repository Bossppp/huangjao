/// <reference lib="webworker" />

import { CacheFirst, ExpirationPlugin, Serwist } from "serwist";

/**
 * The service worker.
 *
 * Its job here is narrow on purpose: exist, so browsers offer to install the
 * app, and serve immutable build assets from cache on repeat visits.
 *
 * It does NOT make the app work offline. Nothing is precached — no
 * `injectionPoint` is configured in ./serwist/[path]/route.ts, so
 * `self.__SW_MANIFEST` is never defined — and there is no navigation fallback,
 * so a page load with no network fails exactly as it would without a worker.
 *
 * That is deliberate. Offline pages need a cache-versioning story and an
 * ~offline route, and a half-finished version of that shows people stale
 * screens. To add it later: set `injectionPoint` and `additionalPrecacheEntries`
 * in the route handler, and give Serwist a `fallbacks` entry.
 */
const serwist = new Serwist({
  // Ship a new worker immediately rather than waiting for every tab to close.
  // Safe precisely because nothing is precached: there is no stale bundle that
  // a half-updated client could be stranded on.
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      // /_next/static/** is content-hashed — a given URL's bytes never change,
      // so CacheFirst is safe and skips the network entirely on repeat visits.
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/_next/static/"),
      handler: new CacheFirst({
        cacheName: "next-static",
        plugins: [new ExpirationPlugin({ maxEntries: 128, maxAgeSeconds: 60 * 60 * 24 * 365 })],
      }),
    },
    {
      matcher: ({ request, sameOrigin }) => sameOrigin && request.destination === "image",
      handler: new CacheFirst({
        cacheName: "images",
        plugins: [new ExpirationPlugin({ maxEntries: 48, maxAgeSeconds: 60 * 60 * 24 * 30 })],
      }),
    },
  ],
});

serwist.addEventListeners();
