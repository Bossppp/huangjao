"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

/**
 * Thai ⇄ Isan switch for the top-right of every app shell.
 *
 * Labels are autonyms, not translated strings: a language picker should name
 * each language in that language, so someone who cannot read the current one
 * can still find their way out.
 *
 * English is a valid locale but deliberately absent — it exists for developers
 * and is reachable at /en, not something to offer patients. On /en neither
 * button reads as pressed, and either one navigates away.
 */
const OPTIONS = [
  { locale: "th", label: "ไทย" },
  { locale: "th-x-isan", label: "อีสาน" },
] as const;

export function LocaleToggle() {
  const t = useTranslations("common");
  const active = useLocale();
  // next-intl's pathname is already stripped of the locale segment, so the same
  // value re-renders correctly under any locale. No route here takes params.
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="border-border1 bg-bg4 inline-flex items-center gap-0.5 rounded-full border p-0.5"
    >
      {OPTIONS.map(({ locale, label }) => {
        const current = active === locale;
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            // Switching locale is a server round-trip, so guard against a second
            // click queueing a second navigation behind the first.
            disabled={isPending}
            aria-pressed={current}
            onClick={() => startTransition(() => router.replace(pathname, { locale }))}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${
              current ? "bg-btn1 text-btn1-fg" : "text-font-cl2 hover:text-font-cl1"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
