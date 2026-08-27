import type { ReactNode } from "react";
import { NonPatientFace } from "@/components/shared/non-patient-face";
import { PatientFace } from "@/components/shared/patient-face";

type RoleCardProps = {
  variant: "non_patient" | "patient";
  title: ReactNode;
  subtitle: string;
  onClick: () => void;
  disabled: boolean;
};

export function RoleCard({ variant, title, subtitle, onClick, disabled }: RoleCardProps) {
  const isPatient = variant === "patient";
  const bgClass = isPatient ? "bg-[#FFEAC2]" : "bg-[#00DF82]/17";
  const titleClass = isPatient ? "text-[#EF5706]" : "text-[#00CD78]";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative flex items-center gap-3 rounded-2xl p-5 text-left transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${bgClass}`}
    >
      <div className="flex-1 space-y-2">
        <h3 className={`text-2xl leading-tight font-bold ${titleClass}`}>{title}</h3>
        <p className="text-font-cl1 text-lg leading-snug font-medium">{subtitle}</p>
      </div>
      <div className="shrink-0">
        {isPatient ? <PatientFace className="size-16" /> : <NonPatientFace className="size-16" />}
      </div>
    </button>
  );
}
