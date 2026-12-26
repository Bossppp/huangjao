import { z } from "zod";

export const GENDER_CODES = ["male", "female", "other"] as const;

export const mobileRegex = /^0\d{9}$/;

/** What the worker types when the person being screened has no phone. */
export const NO_PHONE = "-";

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

export const respondentSchema = z.object({
  firstName: z.string().trim().min(1, "firstNameRequired"),
  lastName: z.string().trim().min(1, "lastNameRequired"),
  gender: z.enum(GENDER_CODES, { error: "genderRequired" }),
  age: z
    .number({ error: "ageInvalid" })
    .int("ageInvalid")
    .min(0, "ageInvalid")
    .max(120, "ageInvalid"),
  phone: z
    .string({ error: "phoneInvalid" })
    .refine((v) => v === NO_PHONE || mobileRegex.test(v), "phoneInvalid"),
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
