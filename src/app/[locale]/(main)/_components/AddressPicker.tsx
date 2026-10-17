"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { loadThaiAddress } from "@/lib/address";
import { readRecentAreas } from "@/lib/address/recent";
import { AreaSelect } from "./AreaSelect";

type Ids = {
  provinceId: number | undefined;
  districtId: number | undefined;
  subDistrictId: number | undefined;
};

type Props = Ids & {
  /** Receives the whole chain: a change higher up clears what is below it. */
  onChange: (next: Ids) => void;
  errors: { [K in keyof Ids]?: string };
};

/**
 * Province → district → sub-district, each a searchable dropdown. A level stays
 * locked until the one above is picked, and changing a level clears every
 * level below it, so the three can never disagree with each other.
 */
export function AddressPicker({ provinceId, districtId, subDistrictId, onChange, errors }: Props) {
  const t = useTranslations("assessment.respondent.area");
  const locale = useLocale();
  // Read once per mount: the list only changes when a screening is submitted,
  // and the form is remounted for the next person anyway.
  const [recent] = useState(readRecentAreas);

  const address = useQuery({
    queryKey: ["thai-address"],
    queryFn: loadThaiAddress,
    staleTime: Infinity,
  });

  if (address.isPending) {
    return (
      <div className="flex items-center gap-2 py-3">
        <span className="border-accent1 size-4 animate-spin rounded-full border-2 border-t-transparent" />
        <span className="text-font-cl2 text-sm">{t("loading")}</span>
      </div>
    );
  }

  if (address.isError) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2.5">
        <span className="text-sm text-red-700">{t("loadFailed")}</span>
        <button
          type="button"
          onClick={() => void address.refetch()}
          className="text-btn1 text-sm font-semibold"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  const data = address.data;
  const province = provinceId === undefined ? undefined : data.province(provinceId);
  const provinceName = province ? (locale === "en" ? province.en : province.th) : "";

  return (
    <>
      <AreaSelect
        id="provinceId"
        label={t("province")}
        placeholder={t("provincePlaceholder")}
        lockedPlaceholder={t("provincePlaceholder")}
        allLabel={t("allProvinces")}
        options={data.provinces}
        recentIds={recent.province}
        value={provinceId}
        onChange={(id) => {
          if (id !== provinceId) {
            onChange({ provinceId: id, districtId: undefined, subDistrictId: undefined });
          }
        }}
        error={errors.provinceId}
      />
      <AreaSelect
        id="districtId"
        label={t("district")}
        placeholder={t("districtPlaceholder")}
        lockedPlaceholder={t("districtLocked")}
        allLabel={t("allDistricts", { province: provinceName })}
        options={provinceId === undefined ? [] : data.districtsOf(provinceId)}
        recentIds={recent.district}
        value={districtId}
        onChange={(id) => {
          if (id !== districtId) {
            onChange({ provinceId, districtId: id, subDistrictId: undefined });
          }
        }}
        disabled={provinceId === undefined}
        error={errors.districtId}
      />
      <AreaSelect
        id="subDistrictId"
        label={t("subDistrict")}
        placeholder={t("subDistrictPlaceholder")}
        lockedPlaceholder={t("subDistrictLocked")}
        allLabel={t("allSubDistricts")}
        options={districtId === undefined ? [] : data.subDistrictsOf(districtId)}
        recentIds={recent.subDistrict}
        value={subDistrictId}
        onChange={(id) => onChange({ provinceId, districtId, subDistrictId: id })}
        disabled={districtId === undefined}
        error={errors.subDistrictId}
      />
    </>
  );
}
