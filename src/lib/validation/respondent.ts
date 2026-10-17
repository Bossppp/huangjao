import { z } from "zod";

// Gender codes. Stored as codes, not Thai words — the transaction payload
// wants "หญิง"/"ชาย", but that translation belongs at the wire boundary
// (src/lib/api/transaction/payload.ts), not in form state.
export const GENDER_CODES = ["male", "female", "other"] as const;

// Thai mobile numbers: 0XXXXXXXXX. Landlines (9 digits) are not accepted.
const mobileRegex = /^0\d{9}$/;

// Ids from src/lib/address. Optional on the way in — the form starts with
// nothing picked, and picking a province clears the district below it — but
// always present on the way out, so code past the form never sees undefined.
const areaId = (message: string) =>
  z
    .number()
    .optional()
    .transform((id, ctx) => {
      if (id === undefined) {
        ctx.addIssue({ code: "custom", message });
        return z.NEVER;
      }
      return id;
    });

/**
 * The person being screened, as typed in by the health worker.
 *
 * Name, gender and age are the payload fields the transaction sends today.
 * Phone and address are collected ahead of LEXTECH adding fields for them —
 * until then they only appear in the console preview (see payload.ts).
 *
 * Age is asked outright rather than derived from a birth date: the worker is
 * asking someone their age face to face, and that is the number they will be
 * told.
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
  phone: z.string({ error: "phoneInvalid" }).regex(mobileRegex, "phoneInvalid"),
  houseNo: z.string({ error: "houseNoRequired" }).trim().min(1, "houseNoRequired"),
  // Optional: town addresses have no หมู่.
  moo: z.string().trim().optional(),
  provinceId: areaId("provinceRequired"),
  districtId: areaId("districtRequired"),
  subDistrictId: areaId("subDistrictRequired"),
});

export type Respondent = z.output<typeof respondentSchema>;
/** What the form holds while it is being filled in. */
export type RespondentDraft = z.input<typeof respondentSchema>;
