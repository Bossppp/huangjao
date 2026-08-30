import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["th", "en"],
  defaultLocale: "th",
  localePrefix: "as-needed",
  // `defaultLocale` alone only decides the fallback when negotiation finds no
  // match — it does not pin the language. With detection on (next-intl's
  // default) an English browser hitting "/" is redirected to "/en", so the app
  // opened in English for most people despite Thai being the default.
  //
  // Turning it off makes "/" always Thai; "/en" still works when asked for
  // directly. It also stops the NEXT_LOCALE cookie being read, which costs
  // nothing today: there is no language switcher, so there is no choice to
  // remember. Revisit this if one is ever added.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
