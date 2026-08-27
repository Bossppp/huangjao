"use client";

import { useTranslations } from "next-intl";
import { useHospital } from "@/lib/api/hooks/doctor";

/** Which risk band's palette this block wears. */
export type RiskAccent = "high" | "medium";

const ACCENT: Record<RiskAccent, { solid: string; outlineBorder: string; outlineText: string }> = {
  high: {
    solid: "bg-risk-high",
    outlineBorder: "border-risk-high/40",
    outlineText: "text-risk-high",
  },
  medium: {
    solid: "bg-risk-medium",
    outlineBorder: "border-risk-medium/40",
    outlineText: "text-risk-medium",
  },
};

type Props = {
  accent: RiskAccent;
  onGetQueue: () => void;
};

export function RiskActions({ accent, onGetQueue }: Props) {
  const t = useTranslations("assessment.result.queueActions");
  const { data: hospital } = useHospital();
  const a = ACCENT[accent];

  const steps = [t("step1"), t("step2")];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-font-cl1 mb-2 text-sm font-semibold">{t("nextStepsTitle")}</p>
        <ul className="flex flex-col gap-2">
          {steps.map((step) => (
            <li key={step} className="flex items-start gap-2.5">
              <span className="bg-font-cl1 mt-2 size-1.5 shrink-0 rounded-full" />
              <span className="text-font-cl1 text-sm leading-relaxed">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onGetQueue}
          className={`w-full rounded-xl py-3.5 text-base font-bold text-white transition-all active:scale-[0.98] ${a.solid}`}
        >
          {t("getQueue")}
        </button>

        {hospital?.phone ? (
          <a
            href={`tel:${hospital.phone}`}
            className={`bg-bg3 flex w-full items-center justify-center rounded-xl border py-3.5 text-base font-bold transition-opacity active:opacity-80 ${a.outlineBorder} ${a.outlineText}`}
          >
            {t("callHospital")}
          </a>
        ) : (
          <span
            className={`bg-bg3 flex w-full items-center justify-center rounded-xl border py-3.5 text-base font-bold opacity-60 ${a.outlineBorder} ${a.outlineText}`}
          >
            {t("callHospital")}
          </span>
        )}
      </div>
    </div>
  );
}
