import { z } from "zod";

// Gender codes. Stored as codes, not Thai words — the transaction payload
// wants "หญิง"/"ชาย", but that translation belongs at the wire boundary
// (src/lib/api/transaction/payload.ts), not in form state.
export const GENDER_CODES = ["male", "female", "other"] as const;

/**
 * The person being screened, as typed in by the health worker. These are
 * exactly the three payload fields the transaction needs beyond the answers
 * (`name_surname`, `gender`, `age`). Age is asked outright rather than derived
 * from a birth date: the worker is asking someone their age face to face, and
 * that is the number they will be told.
 */
export const respondentSchema = z.object({
  firstName: z.string().trim().min(1, "firstNameRequired"),
  lastName: z.string().trim().min(1, "lastNameRequired"),
  gender: z.enum(GENDER_CODES, { error: "genderRequired" }),
  age: z
    .number({ error: "ageInvalid" })
    .int("ageInvalid")
    .min(0, "ageInvalid")
    .max(120, "ageInvalid"),
});

export type Respondent = z.infer<typeof respondentSchema>;
