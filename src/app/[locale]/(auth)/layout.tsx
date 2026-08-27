import type { ReactNode } from "react";
import { HeartHandshake } from "lucide-react";
import { getTranslations } from "next-intl/server";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("common");

  return (
    <div className="bg-bg1 flex min-h-svh flex-col">
      <div className="bg-bg1 md:border-border1/50 mx-auto flex w-full max-w-sm flex-1 flex-col overflow-hidden rounded-2xl shadow-sm md:my-6 md:flex-none md:border md:shadow-lg">
        <header className="bg-bg2 text-font-cl1 flex items-center gap-2 px-5 py-4">
          <span className="text-accent1 flex size-9 items-center justify-center rounded-full bg-white/10">
            <HeartHandshake className="size-5" />
          </span>
          <span className="text-2xl font-semibold tracking-tight">{t("appName")}</span>
        </header>
        <main className="flex flex-1 flex-col px-6 pt-6 pb-8">{children}</main>
      </div>
    </div>
  );
}
