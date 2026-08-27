"use client";

import { Info } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { RoleCard } from "@/components/shared/role-card";
import { useRouter } from "@/i18n/navigation";
import { useSelectRole } from "@/lib/api/hooks/auth";

export default function OnboardingRolePage() {
  const t = useTranslations("onboarding.role");
  const router = useRouter();

  const selectRole = useSelectRole({
    onSuccess: (user) => {
      if (user.role === "patient") {
        router.replace("/onboarding/hospital-number");
      } else {
        router.replace("/");
      }
      router.refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  function onPick(role: "patient" | "non_patient") {
    if (selectRole.isPending) return;
    selectRole.mutate({ role });
  }

  return (
    <div className="flex flex-1 flex-col gap-6 px-1 pt-2">
      <header className="space-y-2">
        <h1 className="text-font-cl1 text-2xl leading-snug font-bold">{t("title")}</h1>
        <p className="text-font-cl1 text-base leading-snug font-medium">{t("subtitle")}</p>
      </header>

      <div className="flex flex-col gap-4">
        <RoleCard
          variant="non_patient"
          title={t("nonPatientTitle")}
          subtitle={t("nonPatientSubtitle")}
          onClick={() => onPick("non_patient")}
          disabled={selectRole.isPending}
        />
        <RoleCard
          variant="patient"
          title={t("patientTitle")}
          subtitle={t("patientSubtitle")}
          onClick={() => onPick("patient")}
          disabled={selectRole.isPending}
        />
      </div>

      <div className="border-accent1/40 bg-bg1 mt-auto flex items-center gap-2 rounded-2xl border px-4 py-3">
        <Info className="text-font-cl1 size-4 shrink-0" />
        <p className="text-font-cl1 text-xs leading-snug font-medium">{t("hint")}</p>
      </div>
    </div>
  );
}
