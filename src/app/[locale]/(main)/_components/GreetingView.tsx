import { ClipboardList, ShieldCheck, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";

/**
 * First screen. Addresses the health worker who will do the screening, not
 * the person being screened — that person never touches the phone.
 */
export function GreetingView({ onStart }: { onStart: () => void }) {
  const t = useTranslations("assessment.greeting");

  const features = [
    { Icon: ClipboardList, text: t("bullet1") },
    { Icon: ShieldCheck, text: t("bullet2") },
    { Icon: Users, text: t("bullet3") },
  ];

  return (
    <div className="flex min-h-full flex-col px-5 pt-5 pb-8">
      <h1 className="text-font-cl1 mt-4 text-2xl leading-snug font-bold">{t("title")}</h1>
      <p className="text-font-cl2 mt-2 text-sm leading-relaxed">{t("description")}</p>

      <div className="mt-6 flex justify-center">
        <div className="bg-bg2 relative h-52 w-52 overflow-hidden rounded-3xl">
          {/* `fill` without `sizes` makes Next assume 100vw and serve a far wider
              variant than the 208px box needs. Not `priority`: it sits below the
              heading and off-screen on a phone, so preloading it would compete
              with the actual LCP element. */}
          <Image src="/ai_boi.png" alt="" fill sizes="208px" className="object-contain p-3" />
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-6">
        {features.map(({ Icon, text }) => (
          <div key={text} className="flex items-center gap-4">
            <Icon className="text-btn1 size-6 shrink-0" />
            <span className="text-font-cl1 text-sm font-medium">{text}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-10">
        <button
          type="button"
          onClick={onStart}
          className="bg-btn1 text-btn1-fg active:bg-btn1-hover w-full rounded-xl py-4 text-base font-semibold transition-all active:scale-[0.98]"
        >
          {t("start")}
        </button>
      </div>
    </div>
  );
}
