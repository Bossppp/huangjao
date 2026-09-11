import type { ReactNode } from "react";
import { HeartHandshake } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LocaleToggle } from "@/components/shared/locale-toggle";

/**
 * Shell for sign-in, registration and onboarding.
 *
 * Same rules as the patient app shell — see (main)/layout.tsx for why the frame
 * starts at `sm` and why the height is capped rather than fixed.
 */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("common");

  return (
    <div className="bg-bg1 flex h-svh flex-col sm:items-center sm:justify-center sm:p-6">
      <div className="bg-bg1 sm:border-border1/50 flex min-h-0 w-full flex-1 flex-col overflow-hidden shadow-sm sm:max-h-168 sm:max-w-sm sm:rounded-3xl sm:border sm:shadow-lg">
        <header className="bg-bg2 text-font-cl1 flex shrink-0 items-center justify-between gap-2 px-5 py-4">
          <span className="flex items-center gap-2">
            <span className="text-accent1 flex size-9 items-center justify-center rounded-full bg-white/10">
              <HeartHandshake className="size-5" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">{t("appName")}</span>
          </span>
          <LocaleToggle />
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-6 pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
