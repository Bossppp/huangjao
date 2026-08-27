import { HeartHandshake } from "lucide-react";
import { getTranslations } from "next-intl/server";

export async function CommonHeader() {
  const t = await getTranslations("common");

  return (
    <header className="bg-bg2 text-font-cl1 flex items-center gap-2 px-5 py-4">
      <span className="text-accent1 flex size-9 items-center justify-center rounded-full bg-white/10">
        <HeartHandshake className="size-5" />
      </span>
      <span className="text-lg font-semibold tracking-tight">{t("appName")}</span>
    </header>
  );
}
