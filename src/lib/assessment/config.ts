import { z } from "zod";

const riskLevelSchema = z.enum(["low", "medium", "high"]);

const optionSchema = z.object({
  id: z.string(),
  score: z.number(),
  minRisk: riskLevelSchema.optional(),
});

const questionSchema = z.object({
  id: z.string(),
  type: z.enum(["radio", "checkbox"]),
  options: z.array(optionSchema),
});

const pageSchema = z.object({
  id: z.string(),
  questionIds: z.array(z.string()),
});

const thresholdSchema = z.object({ min: z.number(), max: z.number() });

const assessmentConfigSchema = z.object({
  id: z.string(),
  pages: z.array(pageSchema),
  questions: z.array(questionSchema),
  thresholds: z.object({
    low: thresholdSchema,
    medium: thresholdSchema,
    high: thresholdSchema,
  }),
});

export type RiskLevel = z.infer<typeof riskLevelSchema>;
export type AssessmentOption = z.infer<typeof optionSchema>;
export type AssessmentQuestion = z.infer<typeof questionSchema>;
export type AssessmentPage = z.infer<typeof pageSchema>;
export type AssessmentConfig = z.infer<typeof assessmentConfigSchema>;

export const assessmentConfig: AssessmentConfig = assessmentConfigSchema.parse({
  id: "tb_screening_ckp_v1",
  pages: [
    { id: "page1", questionIds: ["q01", "q02", "q03"] },
    { id: "page2", questionIds: ["q04", "q05", "q06"] },
  ],
  questions: [
    {
      id: "q01",
      type: "radio",
      options: [
        { id: "q01_yes", score: 3 },
        { id: "q01_no", score: 0 },
      ],
    },
    {
      id: "q02",
      type: "radio",
      options: [
        { id: "q02_yes", score: 3 },
        { id: "q02_no", score: 0 },
      ],
    },
    {
      id: "q03",
      type: "radio",
      options: [
        { id: "q03_yes", score: 1 },
        { id: "q03_no", score: 0 },
      ],
    },
    {
      id: "q04",
      type: "radio",
      options: [
        { id: "q04_yes", score: 1 },
        { id: "q04_no", score: 0 },
      ],
    },
    {
      id: "q05",
      type: "radio",
      options: [
        { id: "q05_yes", score: 1 },
        { id: "q05_no", score: 0 },
      ],
    },
    {
      id: "q06",
      type: "radio",
      options: [
        { id: "q06_yes", score: 1 },
        { id: "q06_no", score: 0 },
      ],
    },
  ],

  thresholds: {
    low: { min: 0, max: 0 },
    medium: { min: 1, max: 2 },
    high: { min: 3, max: 999 },
  },
});

export type ClientOption = {
  id: string;
};

export type ClientQuestion = {
  id: string;
  type: "radio" | "checkbox";
  options: ClientOption[];
};

export type ClientPage = {
  id: string;
  questions: ClientQuestion[];
};

export function toClientPages(config: AssessmentConfig): ClientPage[] {
  const questionMap = new Map(config.questions.map((q) => [q.id, q]));

  return config.pages.map((page): ClientPage => ({
    id: page.id,
    questions: page.questionIds.map((qid): ClientQuestion => {
      const q = questionMap.get(qid)!;
      return {
        id: q.id,
        type: q.type,
        options: q.options.map((o): ClientOption => ({ id: o.id })),
      };
    }),
  }));
}
