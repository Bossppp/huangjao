/**
 * The risk-group question the health worker answers before the symptom
 * questions. Ids double as message keys under `assessment.riskGroups`, and
 * their numbers match the paper form (ข้อ 1–8), with `rg00` for "none".
 *
 * Several groups can apply to one person; `rg00` ("none of these") excludes
 * all the others, and the picker will not let the two be combined.
 *
 * The ids never leave the app — the payload's `s01` carries the Thai text
 * (RISK_GROUP_LABELS in src/lib/api/transaction/payload.ts), so they can be
 * renumbered freely as long as that table follows.
 */
export const RISK_GROUP_IDS = [
  "rg00",
  "rg01",
  "rg02",
  "rg03",
  "rg04",
  "rg05",
  "rg06",
  "rg07",
  "rg08",
] as const;

export type RiskGroupId = (typeof RISK_GROUP_IDS)[number];

export const NO_RISK_GROUP: RiskGroupId = "rg00";
