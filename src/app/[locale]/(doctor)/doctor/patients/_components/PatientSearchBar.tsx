import { Search, SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { unimplemetned } from "@/components/shared/bottom-nav";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function PatientSearchBar({ value, onChange }: Props) {
  const t = useTranslations("doctor.patients");
  const tCommon = useTranslations("common");

  return (
    <div className="flex items-center gap-2">
      <div className="border-border1/50 bg-bg4 flex flex-1 items-center gap-2 rounded-xl border px-3 py-2.5">
        <Search className="text-font-cl2 size-4" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="text-font-cl1 placeholder:text-font-cl2 w-full bg-transparent text-sm outline-none"
        />
      </div>
      <button
        type="button"
        onClick={unimplemetned(tCommon("featureUnavailable"))}
        aria-label={t("filterLabel")}
        className="border-border1/50 bg-bg4 text-font-cl2 hover:text-font-cl1 flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors"
      >
        <SlidersHorizontal className="size-4" />
      </button>
    </div>
  );
}
