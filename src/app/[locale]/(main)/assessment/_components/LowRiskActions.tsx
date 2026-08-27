"use client";

import { Bot, CalendarClock, HandHeart, NotebookPen } from "lucide-react";
import { useTranslations } from "next-intl";
import { unimplemetned } from "@/components/shared/bottom-nav";
import { LinkItem } from "@/components/shared/link-item";

export function LowRiskActions({ onRetake }: { onRetake: () => void }) {
  const t = useTranslations("assessment.result.lowRiskActions");
  const tCommon = useTranslations("common");

  const recommendedBadge = (
    <span className="bg-bg3 border-risk-low text-risk-low rounded-full border px-2 py-0.5 text-[10px] font-semibold">
      {t("recommended")}
    </span>
  );

  return (
    <div className="border-success/30 bg-risk-low-surface/25 flex flex-col gap-2 rounded-2xl border p-2">
      <LinkItem
        icon={<HandHeart className="text-risk-low size-5" />}
        label={t("hygiene")}
        sub={t("hygieneSub")}
        onClick={unimplemetned(tCommon("featureUnavailable"))}
      />
      <LinkItem
        icon={<CalendarClock className="text-risk-low size-5" />}
        label={t("dailyTracking")}
        sub={t("dailyTrackingSub")}
        badge={recommendedBadge}
        onClick={unimplemetned(tCommon("featureUnavailable"))}
      />
      <LinkItem
        icon={<NotebookPen className="text-risk-low size-5" />}
        label={t("retake")}
        sub={t("retakeSub")}
        onClick={onRetake}
      />
      <LinkItem
        icon={<Bot className="text-risk-low size-5" />}
        label={t("aiChatbot")}
        sub={t("aiChatbotSub")}
        onClick={unimplemetned(tCommon("featureUnavailable"))}
      />
    </div>
  );
}
