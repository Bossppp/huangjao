"use client";

import { useState } from "react";
import {
  Bot,
  CalendarCheck,
  HeartHandshake,
  HeartPulse,
  Lightbulb,
  ScrollText,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { ActionCard } from "@/components/shared/action-card";
import { unimplemetned } from "@/components/shared/bottom-nav";
import { OverviewTile } from "@/components/shared/overview-tile";
import { riskIcon, riskIconBg } from "@/components/shared/risk-badge";
import { useRouter } from "@/i18n/navigation";
import { useLatestAssessment } from "@/lib/api/hooks/assessment";
import { useMe } from "@/lib/api/hooks/auth";

function greetingKey(hour: number): "morning" | "afternoon" | "evening" | "night" {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const tRisk = useTranslations("riskLevel");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { data: me } = useMe({ staleTime: 60_000 });
  const { data: latestAssessment } = useLatestAssessment({ staleTime: 60_000 });

  const [hour] = useState(() => new Date().getHours());

  const displayName = me ? `${me.firstName} ${me.lastName.slice(0, 1)}.` : "...";
  const riskLevel = latestAssessment?.riskLevel;

  return (
    <div className="bg-bg1 flex flex-col gap-6 px-5 pt-6 pb-8">
      <section className="space-y-1">
        <p className="text-font-cl1 flex items-center gap-1 text-lg">
          {t(`greeting.${greetingKey(hour)}`)} <span aria-hidden>👋</span>
        </p>
        <h1 className="text-font-cl1 text-3xl font-bold">{displayName}</h1>
        <p className="text-font-cl2 text-sm">{t("tagline")}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-font-cl1 text-sm font-semibold">{t("overview")}</h2>
        <div className="grid grid-cols-3 gap-3">
          <OverviewTile
            icon={<HeartPulse className="size-5" />}
            iconBg="bg-emerald-200/70 text-emerald-700"
            title={t("healthStatus")}
            subtitle={t("healthStatusSubtitle")}
          />
          <OverviewTile
            icon={riskLevel ? riskIcon(riskLevel) : <ScrollText className="size-5" />}
            iconBg={riskLevel ? riskIconBg(riskLevel) : "bg-sky-200/70 text-sky-700"}
            title={t("latestAssessment")}
            subtitle={riskLevel ? tRisk(riskLevel) : t("noAssessment")}
          />
          <OverviewTile
            icon={<Bot className="size-5" />}
            iconBg="bg-fuchsia-200/70 text-fuchsia-700"
            title={t("aiInfo")}
            subtitle={t("aiInfoSubtitle")}
          />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-font-cl1 text-sm font-semibold">{t("actions")}</h2>
        <div className="flex flex-col gap-3">
          <ActionCard
            icon={<ScrollText className="size-5" />}
            title={t("assessment")}
            subtitle={t("assessmentSubtitle")}
            onClick={() => router.push("/assessment")}
          />
          <ActionCard
            icon={<CalendarCheck className="size-5" />}
            title={t("dailyLog")}
            subtitle={t("dailyLogSubtitle")}
            onClick={unimplemetned(tCommon("featureUnavailable"))}
          />
          <ActionCard
            icon={<Lightbulb className="size-5" />}
            title={t("healthTips")}
            subtitle={null}
            onClick={() => router.push("/tips")}
            footer={
              <div className="bg-bg2 mt-3 flex items-center gap-2 rounded-lg px-3 py-2.5">
                <span className="text-accent1">
                  <HeartHandshake className="size-4" />
                </span>
                <span className="text-font-cl1 text-xs">{t("healthTipsHint")}</span>
              </div>
            }
          />
        </div>
      </section>
    </div>
  );
}
