/**
 * The API contract for this frontend.
 *
 * Written by hand — this app ships no server, so there is nothing to generate
 * it from. Every implementation of `ApiClient` (mock and REST) satisfies the
 * same interface, so the UI never learns which one it is talking to.
 */

import type { ClientPage } from "@/lib/assessment/config";
import type { RiskGroupId } from "@/lib/assessment/risk-groups";
import type { Respondent } from "@/lib/validation/respondent";

export type RiskLevel = "low" | "medium" | "high";

export type AssessmentVerdict = {
  riskLevel: RiskLevel;
  score: number;
};

export type AssessmentAnswer = {
  questionId: string;
  optionIds: string[];
};

export type AnswersInput = { answers: AssessmentAnswer[] };

/** A finished screening: who was screened plus what they answered. */
export type SubmitInput = AnswersInput & { respondent: Respondent; riskGroups: RiskGroupId[] };

export type AssessmentResult = AssessmentVerdict & {
  submittedAt: Date;
};

export interface ApiClient {
  assessment: {
    getPages(): Promise<{ pages: ClientPage[] }>;
    /** Score and transmit a finished screening. */
    submit(input: SubmitInput): Promise<AssessmentResult>;
  };
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
