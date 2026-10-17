import { z } from "zod";
import { assessmentConfig } from "@/lib/assessment/config";
import type { ThaiAddress } from "@/lib/address";
import type { RiskGroupId } from "@/lib/assessment/risk-groups";
import type { Respondent } from "@/lib/validation/respondent";
import type { AssessmentAnswer } from "../types";

const SYMPTOM_FIELDS = ["q01", "q02", "q03", "q04", "q05", "q06"] as const;

// =============================================================
// Payload schema
// =============================================================

const transactionPayloadSchema = z.object({
  transaction_id: z.string(),
  name_surname: z.string(),
  gender: z.string(),
  age: z.string(),
  q01: z.string(),
  q02: z.string(),
  q03: z.string(),
  q04: z.string(),
  q05: z.string(),
  q06: z.string(),
  total_score: z.string(),
  completed_date: z.string(),
});

export const transactionEnvelopeSchema = z.object({
  event: z.literal("huangjao_transaction"),
  payload: transactionPayloadSchema,
});

export type TransactionEnvelope = z.infer<typeof transactionEnvelopeSchema>;

export type TransactionResponse = {
  success: boolean;
  data: { accepted: boolean; dryRun: boolean; event: string; timestamp: string };
  requestId: string;
};

// =============================================================
// Field builders
// =============================================================

const GENDER_LABELS: Record<string, string> = {
  male: "ชาย",
  female: "หญิง",
  other: "อื่นๆ",
};

// ISO 8601 with whole seconds — what the spec's example shows.
function formatCompletedDate(date: Date): string {
  const whole = new Date(date);
  whole.setMilliseconds(0);
  return whole.toISOString();
}

function scoreFor(questionId: string, answers: AssessmentAnswer[]): number {
  const question = assessmentConfig.questions.find((q) => q.id === questionId);
  const answer = answers.find((a) => a.questionId === questionId);
  if (!question || !answer) return 0;

  return answer.optionIds.reduce((sum, optionId) => {
    const option = question.options.find((o) => o.id === optionId);
    return sum + (option?.score ?? 0);
  }, 0);
}

// =============================================================
// Builder
// =============================================================

export type BuildTransactionInput = {
  respondent: Respondent;
  answers: AssessmentAnswer[];
  completedAt?: Date;
  transactionId?: string;
};

export function buildTransactionEnvelope({
  respondent,
  answers,
  completedAt = new Date(),
  transactionId = crypto.randomUUID(),
}: BuildTransactionInput): TransactionEnvelope {
  const scores = SYMPTOM_FIELDS.map((field) => ({
    field,
    score: scoreFor(field, answers),
  }));

  const totalScore = scores.reduce((sum, s) => sum + s.score, 0);

  const envelope: TransactionEnvelope = {
    event: "huangjao_transaction",
    payload: {
      transaction_id: transactionId,
      name_surname: `${respondent.firstName} ${respondent.lastName}`.trim(),
      gender: GENDER_LABELS[respondent.gender] ?? respondent.gender,
      age: String(respondent.age),
      ...Object.fromEntries(scores.map((s) => [s.field, String(s.score)])),
      total_score: String(totalScore),
      completed_date: formatCompletedDate(completedAt),
    } as TransactionEnvelope["payload"],
  };

  // Fail loudly here rather than eating a 422 from the server.
  return transactionEnvelopeSchema.parse(envelope);
}

// =============================================================
// Pending fields — collected, not yet sent
// =============================================================
//
// OSD is adding these to the LEXTECH payload. Until the spec lands they are
// built here and only logged (see sendTransaction in ../mock/client.ts), so
// the shape can be agreed before anything is transmitted. The names are
// provisional: when the spec arrives, move each field into
// transactionPayloadSchema above under whatever name it ends up with.
//
// Areas go out as Thai names, whatever language the form was filled in.

export type PendingPayloadFields = {
  phone: string;
  house_no: string;
  moo: string;
  sub_district: string;
  district: string;
  province: string;
  risk_groups: RiskGroupId[];
};

export function buildPendingFields({
  respondent,
  riskGroups,
  address,
}: {
  respondent: Respondent;
  riskGroups: RiskGroupId[];
  address: ThaiAddress;
}): PendingPayloadFields {
  return {
    phone: respondent.phone,
    house_no: respondent.houseNo,
    moo: respondent.moo ?? "",
    sub_district: address.subDistrict(respondent.subDistrictId)?.th ?? "",
    district: address.district(respondent.districtId)?.th ?? "",
    province: address.province(respondent.provinceId)?.th ?? "",
    risk_groups: riskGroups,
  };
}
