import { type AssessmentConfig, type RiskLevel, assessmentConfig } from "./config";

const RISK_ORDER: RiskLevel[] = ["low", "medium", "high"];

function maxRisk(a: RiskLevel, b: RiskLevel | undefined): RiskLevel {
  if (!b) return a;
  return RISK_ORDER.indexOf(a) >= RISK_ORDER.indexOf(b) ? a : b;
}

function scoreToRisk(config: AssessmentConfig, score: number): RiskLevel {
  const { thresholds } = config;
  if (score >= thresholds.high.min && score <= thresholds.high.max) return "high";
  if (score >= thresholds.medium.min && score <= thresholds.medium.max) return "medium";
  return "low";
}

export type AssessmentAnswer = {
  questionId: string;
  optionIds: string[];
};

export type AssessmentVerdict = {
  riskLevel: RiskLevel;
  score: number;
};

export function computeVerdict(
  answers: AssessmentAnswer[],
  config: AssessmentConfig = assessmentConfig,
): AssessmentVerdict {
  const optionMap = new Map<string, { score: number; minRisk?: RiskLevel }>();
  for (const question of config.questions) {
    for (const option of question.options) {
      optionMap.set(option.id, { score: option.score, minRisk: option.minRisk });
    }
  }

  let score = 0;
  let minRisk: RiskLevel | undefined;

  for (const answer of answers) {
    for (const optionId of answer.optionIds) {
      const option = optionMap.get(optionId);
      if (!option) continue;
      score += option.score;
      if (option.minRisk) minRisk = maxRisk(option.minRisk, minRisk);
    }
  }

  const baseRisk = scoreToRisk(config, score);
  const riskLevel = maxRisk(baseRisk, minRisk);

  return { riskLevel, score };
}
