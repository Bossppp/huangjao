"use client";

import { HeartPulse, Hourglass, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { unimplemetned } from "@/components/shared/bottom-nav";
import { useRouter } from "@/i18n/navigation";
import { useDashboardStats, useDoctorMe } from "@/lib/api/hooks/doctor";
import DoctorHeader from "./_components/DoctorHeader";
import MedVideoList from "./_components/MedVideoList";
import StatCard from "./_components/StatCard";

export default function DoctorDashboardPage() {
  const t = useTranslations("doctor");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { data: me } = useDoctorMe({ staleTime: 60_000 });
  const { data: stats } = useDashboardStats({ staleTime: 30_000 });

  const featureUnavailable = unimplemetned(tCommon("featureUnavailable"));

  return (
    <div className="flex flex-col pb-6">
      <DoctorHeader
        greeting={t("greeting")}
        prefix={me?.prefix ?? ""}
        firstName={me?.firstName ?? "..."}
        specialty={me?.specialty ?? ""}
        hospitalName={me?.hospitalName ?? ""}
      />

      {/* Each card is one stage of the funnel, and opens the patient list
          pre-filtered to exactly the rows it counted. */}
      <section className="space-y-3 px-5 pt-4 lg:px-8 lg:pt-6">
        <h2 className="text-font-cl1 text-sm font-semibold">{t("patientsOverview")}</h2>
        <div className="grid grid-cols-3 gap-3 lg:gap-6">
          <StatCard
            icon={<HeartPulse className="size-5" />}
            iconBg="border-blue-200 bg-blue-50 text-blue-600"
            value={stats?.current ?? "—"}
            label={t("cards.current")}
            onClick={() => router.push("/doctor/patients?filter=active")}
          />
          <StatCard
            icon={<User className="size-5" />}
            iconBg="border-red-200 bg-red-50 text-red-600"
            value={stats?.highRisk ?? "—"}
            label={t("cards.highRisk")}
            onClick={() => router.push("/doctor/patients?filter=high_risk")}
          />
          <StatCard
            icon={<Hourglass className="size-5" />}
            iconBg="border-amber-200 bg-amber-50 text-amber-600"
            value={stats?.waitingResult ?? "—"}
            label={t("cards.waitingResult")}
            onClick={() => router.push("/doctor/patients?filter=waiting_result")}
          />
        </div>
      </section>

      <section className="px-5 pt-6 lg:px-8">
        <MedVideoList onItemClick={featureUnavailable} onSeeAll={featureUnavailable} />
      </section>
    </div>
  );
}
