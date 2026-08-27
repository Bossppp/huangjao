import { useTranslations } from "next-intl";
import { formatThaiDate, statusBadge, type PatientRow } from "./patient-status";

type Props = {
  patients: PatientRow[];
  onSelect: (id: string) => void;
};

export default function PatientTable({ patients, onSelect }: Props) {
  const t = useTranslations("doctor.patients");
  const tStatus = useTranslations("doctor.status");

  if (patients.length === 0) {
    return <p className="text-font-cl2 py-12 text-center text-sm">{t("empty")}</p>;
  }

  return (
    <div className="border-border1/40 bg-bg4 overflow-hidden rounded-xl border">
      {/* header row */}
      <div className="border-border1/40 bg-bg3 text-font-cl2 grid grid-cols-[1.6fr_1fr_0.5fr_1fr] gap-2 border-b px-3 py-2 text-[11px] font-semibold">
        <span>{t("columns.name")}</span>
        <span>{t("columns.hn")}</span>
        <span className="text-center">{t("columns.type")}</span>
        <span className="text-right">{t("columns.status")}</span>
      </div>

      <ul>
        {patients.map((p) => {
          const badge = statusBadge(p);
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onSelect(p.id)}
                className="border-border1/30 active:bg-bg3 grid w-full grid-cols-[1.6fr_1fr_0.5fr_1fr] items-center gap-2 border-b px-3 py-3 text-left transition-colors last:border-b-0"
              >
                <span className="flex flex-col">
                  <span className="text-font-cl1 text-sm font-medium">
                    {p.firstName} {p.lastName}
                  </span>
                  <span className="text-font-cl2 text-[11px]">
                    {t("checkinPrefix")} {formatThaiDate(p.lastCheckinAt)}
                  </span>
                </span>
                <span className="text-font-cl2 text-xs">{p.hospitalNumber}</span>
                <span className="text-font-cl2 text-center text-xs">{p.patientType}</span>
                <span className={`text-right text-xs font-semibold ${badge.className}`}>
                  {tStatus(badge.key)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
