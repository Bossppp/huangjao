import type { ReactNode } from "react";
import { HeartHandshake } from "lucide-react";
import { getTranslations } from "next-intl/server";

/**
 * Shell for sign-in, registration and onboarding.
 *
 * Same height rule as the patient app: pinned to the viewport so a tall step
 * (the PIN pad especially) scrolls inside the card instead of stretching the
 * page. The width cap starts at `md` — see (main)/layout.tsx.
 */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("common");

  return (
    <div className="bg-bg1 flex h-svh flex-col md:h-auto md:min-h-svh">
      <div className="bg-bg1 md:border-border1/50 mx-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-2xl shadow-sm md:my-6 md:max-w-sm md:flex-none md:border md:shadow-lg">
        <header className="bg-bg2 text-font-cl1 flex shrink-0 items-center gap-2 px-5 py-4">
          <span className="text-accent1 flex size-9 items-center justify-center rounded-full bg-white/10">
            <HeartHandshake className="size-5" />
          </span>
          <span className="text-2xl font-semibold tracking-tight">{t("appName")}</span>
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-6 pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
