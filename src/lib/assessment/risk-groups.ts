/**
 * The risk-group question the health worker answers before the symptom
 * questions. Ids double as message keys under `assessment.riskGroups`.
 *
 * Several groups can apply to one person; `rg08` ("none of these") excludes
 * all the others, and the picker will not let the two be combined.
 *
 * Not in the transaction payload yet — the ids only appear in the console
 * preview (src/lib/api/transaction/payload.ts) until LEXTECH adds a field.
 * Keep them stable: they are what will be sent.
 */
export const RISK_GROUP_IDS = [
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

export const NO_RISK_GROUP: RiskGroupId = "rg08";
