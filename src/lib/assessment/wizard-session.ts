import { z } from "zod";
import { RISK_GROUP_IDS } from "./risk-groups";
import { respondentSchema } from "@/lib/validation/respondent";
import { roleSchema, screenerSchema } from "@/lib/validation/screener";

/**
 * Where the wizard parks its state while the page remounts.
 *
 * Switching language changes the `[locale]` segment of the URL, and that is
 * the root layout — Next.js unmounts the whole tree and mounts it again, so
 * React state alone would drop the worker back to the greeting mid-survey.
 *
 * sessionStorage, not localStorage: it is scoped to the tab and gone when the
 * tab closes, which is the right lifetime for someone else's name and age.
 * The wizard clears it the moment a screening is finished with.
 */
// v2: respondent gained phone + address, risk group became a list.
// v3: risk groups renumbered (rg07/rg08 changed meaning), so a v2 snapshot
// left in an open tab must not be read back.
// v4: role + screener phases ahead of the respondent.
const KEY = "huangjao.survey.v4";

const snapshotSchema = z.object({
  phase: z.enum([
    "greeting",
    "role",
    "screener",
    "respondent",
    "riskGroup",
    "quiz",
    "submitting",
    "result",
  ]),
  role: roleSchema.nullable(),
  screener: screenerSchema.nullable(),
  respondent: respondentSchema.nullable(),
  riskGroups: z.array(z.enum(RISK_GROUP_IDS)),
  quiz: z.object({
    pageIdx: z.number().int().min(0),
    answers: z.record(z.string(), z.array(z.string())),
  }),
  result: z
    .object({
      riskLevel: z.enum(["low", "medium", "high"]),
      score: z.number(),
      // JSON has no Date; it went in as an ISO string.
      submittedAt: z.coerce.date(),
    })
    .nullable(),
});

export type WizardSnapshot = z.infer<typeof snapshotSchema>;

// Browser only. The wizard reads this in a state initializer, which is fine
// solely because page.tsx loads it with `ssr: false` — call it from anything
// the server renders and the two sides disagree (hydration mismatch).
export function readWizardSession(): WizardSnapshot | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = snapshotSchema.safeParse(JSON.parse(raw));
    // Anything malformed is treated as nothing saved, not as an error — a
    // stale shape from an older build should not wedge the app.
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function writeWizardSession(snapshot: WizardSnapshot): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {
    // Storage full or blocked (private mode): the survey still works, it just
    // will not survive a language switch.
  }
}

export function clearWizardSession(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to do — if we could not write, there is nothing to clear.
  }
}
