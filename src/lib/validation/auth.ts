import { z } from "zod";

// Thai mobile numbers: 0XXXXXXXXX (10 digits, starting with 0).
const phoneRegex = /^0\d{9}$/;
// Thai national ID card: 13 digits, optionally dash-separated.
const idCardRegex = /^\d{13}$/;
// Hospital number: 8–13 digits.
const hospitalNumberRegex = /^\d{8,13}$/;
// 6-digit numeric PIN / OTP.
const sixDigitRegex = /^\d{6}$/;

// Canonical title codes — translated for display in the register form.
export const PREFIX_CODES = ["mr", "ms", "mrs", "master", "miss"] as const;

// Gender codes. Stored as codes, not Thai words — the transaction payload
// wants "หญิง"/"ชาย", but that translation belongs at the wire boundary
// (src/lib/api/transaction/payload.ts), not in stored data.
export const GENDER_CODES = ["male", "female", "other"] as const;

// Date of birth as a form value: an ISO calendar date, "YYYY-MM-DD".
// Required because the transaction payload needs `age`, which is derived
// from it at submit time rather than stored.
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const registerSchema = z.object({
  prefix: z.enum(PREFIX_CODES, { error: "prefixRequired" }),
  firstName: z.string().min(1, "firstNameRequired"),
  lastName: z.string().min(1, "lastNameRequired"),
  email: z.email("emailInvalid"),
  password: z.string().min(8, "passwordMin"),
  phone: z.string().regex(phoneRegex, "phoneInvalid"),
  gender: z.enum(GENDER_CODES, { error: "genderRequired" }),
  dateOfBirth: z
    .string()
    .regex(isoDateRegex, "dateOfBirthInvalid")
    .refine((v) => {
      const d = new Date(v);
      // Reject unparseable dates and anything in the future.
      return !Number.isNaN(d.getTime()) && d <= new Date();
    }, "dateOfBirthInvalid"),
  idCard: z.string().regex(idCardRegex, "idCardInvalid").optional().or(z.literal("")),
  address: z.string().optional(),
});

// Server-side PIN payload (set during onboarding, after OTP).
export const pinSchema = z.object({
  pin: z.string().regex(sixDigitRegex, "pinInvalid"),
});

export const loginSchema = z
  .object({
    // Phone (0XXXXXXXXX) or email — resolved server-side by presence of "@".
    identifier: z.string().min(1, "identifierRequired"),
    // Which secret the user is presenting.
    method: z.enum(["password", "pin"]).default("password"),
    // The password or the 6-digit PIN, depending on `method`.
    credential: z.string().min(1, "credentialRequired"),
    // Which credential store to authenticate against. Doctors are provisioned
    // by the hospital (no self-register) and live in the separate `doctors` table.
    actor: z.enum(["user", "doctor"]).default("user"),
  })
  .superRefine((input, ctx) => {
    if (input.method === "pin" && !sixDigitRegex.test(input.credential)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["credential"],
        message: "pinInvalid",
      });
    }
  });

export const selectRoleSchema = z.object({
  role: z.enum(["patient", "non_patient"]),
});

export const hospitalNumberSchema = z.object({
  hospitalNumber: z.string().regex(hospitalNumberRegex, "hospitalNumberInvalid"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type PinInput = z.infer<typeof pinSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SelectRoleInput = z.infer<typeof selectRoleSchema>;
export type HospitalNumberInput = z.infer<typeof hospitalNumberSchema>;
