import { z } from "zod";
import { mobileRegex } from "./respondent";

/** Who is holding the phone: a health worker, the person themselves, or a relative. */
export const ROLES = ["worker", "self", "family"] as const;

export const roleSchema = z.enum(ROLES);

export type Role = z.infer<typeof roleSchema>;

/**
 * The person filling the survey in on someone else's behalf. Asked of workers
 * and relatives only, and kept on the device: the transaction has no slot for
 * it.
 */
export const screenerSchema = z.object({
  firstName: z.string().trim().min(1, "firstNameRequired"),
  lastName: z.string().trim().min(1, "lastNameRequired"),
  phone: z.string({ error: "phoneInvalid" }).regex(mobileRegex, "phoneInvalid"),
});

export type Screener = z.output<typeof screenerSchema>;
export type ScreenerDraft = z.input<typeof screenerSchema>;
