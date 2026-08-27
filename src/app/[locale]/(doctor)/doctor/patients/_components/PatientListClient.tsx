"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { unimplemetned } from "@/components/shared/bottom-nav";
import { useRouter } from "@/i18n/navigation";
import { useDoctorPatients } from "@/lib/api/hooks/doctor";
import FilterTabs from "./FilterTabs";
import PatientSearchBar from "./PatientSearchBar";
import PatientTable from "./PatientTable";
import type { PatientFilter } from "./patient-status";

type Props = {
  initialFilter: PatientFilter;
};

export default function PatientListClient({ initialFilter }: Props) {
  const t = useTranslations("doctor.patients");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [filter, setFilter] = useState<PatientFilter>(initialFilter);
  const [search, setSearch] = useState("");

  const { data: patients, isLoading } = useDoctorPatients({
    filter,
    search: search.trim(),
  });

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-8 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push("/doctor/dashboard")}
          aria-label={t("back")}
          className="text-font-cl1 active:bg-bg4 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-font-cl1 text-lg font-bold">{t("title")}</h1>
      </div>

      <PatientSearchBar value={search} onChange={setSearch} />
      <FilterTabs value={filter} onChange={setFilter} />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <span className="border-accent1 size-7 animate-spin rounded-full border-2 border-t-transparent" />
        </div>
      ) : (
        <PatientTable
          patients={patients ?? []}
          onSelect={unimplemetned(tCommon("featureUnavailable"))}
        />
      )}
    </div>
  );
}
