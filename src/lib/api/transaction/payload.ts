import { z } from "zod";
import { assessmentConfig } from "@/lib/assessment/config";
import type { ThaiAddress } from "@/lib/address";
import { RISK_GROUP_IDS, type RiskGroupId } from "@/lib/assessment/risk-groups";
import type { Respondent } from "@/lib/validation/respondent";
import type { AssessmentAnswer } from "../types";

const SYMPTOM_FIELDS = ["q01", "q02", "q03", "q04", "q05", "q06"] as const;

// =============================================================
// Payload schema
// =============================================================

const transactionPayloadSchema = z.object({
  transaction_id: z.string(),
  name_surname: z.string(),
  telemed: z.string(),
  house_no: z.string(),
  village_no: z.string(),
  subdistrict: z.string(),
  district: z.string(),
  province: z.string(),
  gender: z.string(),
  age: z.string(),
  s01: z.string(),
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

const RISK_GROUP_LABELS: Record<RiskGroupId, string> = {
  rg00: "ไม่อยู่ในกลุ่มเสี่ยงใดเลย",
  rg01: "กลุ่มผู้สัมผัสร่วมบ้าน/ร่วมงาน/ร่วมเรียน ผู้ป่วยวัณโรค",
  rg02: "กลุ่มผู้ติดเชื้อ/ผู้ป่วยเอดส์ที่มารับบริการ",
  rg03: "กลุ่มผู้สูงอายุประเภทติดบ้านติดเตียง",
  rg04: "กลุ่มผู้ป่วยโรคเรื้อรังประเภทสีเขียวเข้มถึงสีดำ (เบาหวาน/ความดัน/COPD/Stroke/มะเร็ง)",
  rg05: "กลุ่มแรงงานต่างด้าว",
  rg06: "กลุ่มผู้ต้องขัง/เคยต้องโทษ",
  rg07: "กลุ่มอสม./บุคลากรสาธารณสุข",
  rg08: "กลุ่มอื่นๆ เช่น ติดสุรา ติดยาเสพติด จิตเวช ผู้พิการ ภาวะทุพโภชนาการ ผู้ได้รับยากดภูมิคุ้มกัน",
};

function formatRiskGroups(ids: RiskGroupId[]): string {
  return RISK_GROUP_IDS.filter((id) => ids.includes(id))
    .map((id) => RISK_GROUP_LABELS[id])
    .join(", ");
}

const BANGKOK_PROVINCE_ID = 1;

function addressFields(respondent: Respondent, address: ThaiAddress) {
  const subDistrict = address.subDistrict(respondent.subDistrictId)?.th ?? "";
  const district = address.district(respondent.districtId)?.th ?? "";
  const province = address.province(respondent.provinceId)?.th ?? "";
  const bangkok = respondent.provinceId === BANGKOK_PROVINCE_ID;

  return {
    house_no: `บ้านเลขที่ ${respondent.houseNo}`,
    village_no: respondent.moo ? `หมู่ที่ ${respondent.moo}` : "",
    subdistrict: `${bangkok ? "แขวง" : "ตำบล"}${subDistrict}`,
    district: `${bangkok ? "เขต" : "อำเภอ"}${district}`,
    province: bangkok ? province : `จังหวัด${province}`,
  };
}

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
  riskGroups: RiskGroupId[];
  address: ThaiAddress;
  answers: AssessmentAnswer[];
  completedAt?: Date;
  transactionId?: string;
};

export function buildTransactionEnvelope({
  respondent,
  riskGroups,
  address,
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
      telemed: respondent.phone,
      ...addressFields(respondent, address),
      gender: GENDER_LABELS[respondent.gender] ?? respondent.gender,
      age: String(respondent.age),
      s01: formatRiskGroups(riskGroups),
      ...Object.fromEntries(scores.map((s) => [s.field, String(s.score)])),
      total_score: String(totalScore),
      completed_date: formatCompletedDate(completedAt),
    } as TransactionEnvelope["payload"],
  };

  return transactionEnvelopeSchema.parse(envelope);
}
