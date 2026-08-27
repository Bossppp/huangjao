import { formatThaiDate } from "@/lib/format-date";
import { PATIENT_FILTERS, type PatientFilter, type PatientRow } from "@/lib/api/types";

// Re-exported so the patient-list components keep importing everything they
// need from one module. `formatThaiDate` now lives in @/lib/format-date so the
// doctor portal and the rest of the app render dates identically.
export { PATIENT_FILTERS, formatThaiDate };
export type { PatientFilter, PatientRow };

export function isPatientFilter(value: unknown): value is PatientFilter {
  return typeof value === "string" && (PATIENT_FILTERS as readonly string[]).includes(value);
}

export type StatusKey = "active" | "waiting_result" | "completed" | "high_risk" | "unknown";

/**
 * Status badge = where the person sits in the funnel, NOT their risk score.
 * Treatment status drives it; only a row with no treatment status yet is a
 * high-risk suspect (stage 1) awaiting consult. So a confirmed patient who
 * happens to be high-risk still reads "กำลังรักษา", not "เสี่ยงสูง".
 *
 * Returns an i18n key (resolved by the caller via `doctor.status.*`) plus the
 * colour class.
 */
export function statusBadge(p: PatientRow): { key: StatusKey; className: string } {
  switch (p.treatmentStatus) {
    case "active":
      return { key: "active", className: "text-emerald-600" };
    case "waiting_result":
      return { key: "waiting_result", className: "text-amber-600" };
    case "completed":
      return { key: "completed", className: "text-font-cl2" };
    default:
      // No treatment status yet → high-risk suspect awaiting consult.
      return p.riskLevel === "high"
        ? { key: "high_risk", className: "text-red-600" }
        : { key: "unknown", className: "text-font-cl2" };
  }
}
