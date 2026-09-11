/**
 * The risk-group question the health worker answers before the symptom
 * questions. Ids double as message keys under `assessment.riskGroups`.
 *
 * Screen-only for now: the transaction payload has no field for it, so the
 * choice is kept in wizard state and never sent. When LEXTECH adds a slot, map
 * these ids to it in src/lib/api/transaction/payload.ts — do not rename them
 * out of step with whatever the spec ends up calling them.
 */
export const RISK_GROUP_IDS = ["rg01", "rg02", "rg03", "rg04", "rg05", "rg06", "rg07"] as const;

export type RiskGroupId = (typeof RISK_GROUP_IDS)[number];
