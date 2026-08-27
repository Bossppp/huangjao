import { createSerwistRoute } from "@serwist/turbopack";

/**
 * Compiles ../../sw.ts and serves it as a static file at /serwist/sw.js.
 *
 * This is @serwist/turbopack's whole trick: rather than hooking the bundler
 * (which @serwist/next does via webpack, and would silently produce nothing
 * under Turbopack — the Next 16 default), the worker is built by esbuild inside
 * a route handler and emitted at build time.
 *
 * `/serwist/sw.js` contains a dot, so `src/proxy.ts`'s next-intl matcher already
 * skips it — the worker is never locale-prefixed.
 */
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    swSrc: "src/app/sw.ts",
    useNativeEsbuild: true,
    // No additionalPrecacheEntries: see the comment in sw.ts — this build is
    // installable, not offline-capable.
  },
);
