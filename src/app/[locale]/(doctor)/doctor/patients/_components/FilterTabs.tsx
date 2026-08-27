import { useTranslations } from "next-intl";
import { PATIENT_FILTERS, type PatientFilter } from "./patient-status";

type Props = {
  value: PatientFilter;
  onChange: (filter: PatientFilter) => void;
};

export default function FilterTabs({ value, onChange }: Props) {
  const t = useTranslations("doctor.patients.filters");

  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
      {PATIENT_FILTERS.map((filter) => {
        const active = filter === value;
        return (
          <button
            key={filter}
            type="button"
            onClick={() => onChange(filter)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              active ? "bg-btn1 text-btn1-fg" : "bg-bg4 text-font-cl2 hover:text-font-cl1"
            }`}
          >
            {t(filter)}
          </button>
        );
      })}
    </div>
  );
}
