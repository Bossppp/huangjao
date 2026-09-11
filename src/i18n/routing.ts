import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["th", "en", "th-x-isan"],
  defaultLocale: "th",
  localePrefix: {
    mode: "as-needed",
    // Isan needs a tag `Intl` accepts: a bare "isan" throws RangeError (a
    // four-letter primary subtag is not valid BCP 47) and "tts" — its ISO
    // 639-3 code — silently resolves to en-US for want of CLDR data.
    // "th-x-isan" canonicalises to itself and resolves to Thai, which is the
    // right behaviour for dates and numbers. The id is not what the URL has to
    // show, though, so it is mapped to the name people actually use.
    prefixes: { "th-x-isan": "/isan" },
  },
  // `defaultLocale` alone only decides the fallback when negotiation finds no
  // match — it does not pin the language. With detection on (next-intl's
  // default) an English browser hitting "/" is redirected to "/en", so the app
  // opened in English for most people despite Thai being the default.
  //
  // Turning it off makes "/" always Thai; "/en" and "/isan" still work when
  // asked for directly. It also stops the NEXT_LOCALE cookie being read, so the
  // header switcher's choice does not survive a later visit to a bare "/" —
  // accepted deliberately, because reading the cookie means turning detection
  // back on, which brings the English redirect back with it. The locale lives
  // in the URL instead, which is shareable and bookmarkable.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
