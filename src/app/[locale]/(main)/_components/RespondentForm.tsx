"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { MaskedInput } from "@/components/shared/masked-input";
import { Input } from "@/components/shadcn/input";
import {
  GENDER_CODES,
  NO_PHONE,
  respondentSchema,
  type Respondent,
  type RespondentDraft,
} from "@/lib/validation/respondent";
import type { Role } from "@/lib/validation/screener";
import { AddressPicker } from "./AddressPicker";

export const RESPONDENT_FORM_ID = "respondent-form";

// The heading speaks to whoever holds the phone, about whoever is being screened.
const HEADING = {
  worker: { title: "title", subtitle: "subtitle" },
  family: { title: "title", subtitle: "subtitleFamily" },
  self: { title: "titleSelf", subtitle: "subtitleSelf" },
} as const satisfies Record<Role, { title: string; subtitle: string }>;

const inputClassName =
  "text-font-cl1 placeholder:text-font-cl2 h-auto border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0";

type Props = {
  role: Role;
  /** Comes back filled when the worker steps back from a later step. */
  defaultValues?: Respondent;
  onSubmit: (respondent: Respondent) => void;
};

/**
 * Who is being screened, in two cards: the person, then where they live.
 * Submitted by the StepShell's action button via the form id, so the button
 * can live in the shared chrome.
 */
export function RespondentForm({ role, defaultValues, onSubmit }: Props) {
  const t = useTranslations("assessment.respondent");
  const tGender = useTranslations("assessment.respondent.genderOptions");
  const tValidation = useTranslations("validation");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm<RespondentDraft, unknown, Respondent>({
    resolver: zodResolver(respondentSchema),
    defaultValues,
  });

  const [provinceId, districtId, subDistrictId] = useWatch({
    control,
    name: ["provinceId", "districtId", "subDistrictId"],
  });

  const errorText = (message: string | undefined) => message && tValidation(message);

  return (
    <form id={RESPONDENT_FORM_ID} onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <p className="text-font-cl1 text-sm leading-relaxed font-semibold">
          {t(HEADING[role].title)}
        </p>
        <p className="text-font-cl2 text-xs">{t(HEADING[role].subtitle)}</p>
      </div>

      <section className="bg-bg2 flex flex-col gap-4 rounded-xl p-5">
        <h2 className="text-font-cl1 text-sm font-semibold">{t("personalSection")}</h2>

        <FormField
          id="firstName"
          required
          label={t("firstName")}
          error={errorText(errors.firstName?.message)}
        >
          <Input
            id="firstName"
            type="text"
            autoComplete="off"
            placeholder={t("firstNamePlaceholder")}
            className={inputClassName}
            {...register("firstName")}
          />
        </FormField>

        <FormField
          id="lastName"
          required
          label={t("lastName")}
          error={errorText(errors.lastName?.message)}
        >
          <Input
            id="lastName"
            type="text"
            autoComplete="off"
            placeholder={t("lastNamePlaceholder")}
            className={inputClassName}
            {...register("lastName")}
          />
        </FormField>

        {/* A segmented control rather than a select: three options, and the
            worker is tapping through this for one person after another. */}
        <div className="space-y-1.5">
          <span className="text-font-cl1 text-xs font-medium">
            {t("gender")}
            <span className="text-red-600" aria-hidden="true">
              {" *"}
            </span>
          </span>
          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <div
                role="radiogroup"
                aria-label={t("gender")}
                className="border-border1 bg-bg4 grid grid-cols-3 gap-1 rounded-lg border p-1"
              >
                {GENDER_CODES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={field.value === code}
                    onClick={() => field.onChange(code)}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      field.value === code
                        ? "bg-btn1 text-btn1-fg"
                        : "text-font-cl2 hover:text-font-cl1"
                    }`}
                  >
                    {tGender(code)}
                  </button>
                ))}
              </div>
            )}
          />
          {errors.gender?.message && (
            <p className="text-xs text-red-600">{tValidation(errors.gender.message)}</p>
          )}
        </div>

        <FormField
          id="age"
          required
          label={t("age")}
          icon={<span className="text-sm">{t("ageUnit")}</span>}
          error={errorText(errors.age?.message)}
        >
          <Input
            id="age"
            type="number"
            inputMode="numeric"
            min={0}
            max={120}
            placeholder={t("agePlaceholder")}
            className={inputClassName}
            {...register("age", { valueAsNumber: true })}
          />
        </FormField>

        <FormField id="phone" required label={t("phone")} error={errorText(errors.phone?.message)}>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <MaskedInput
                id="phone"
                groups={[3, 3, 4]}
                blank={NO_PHONE}
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                autoComplete="off"
                placeholder={t("phonePlaceholder")}
                className={inputClassName}
              />
            )}
          />
        </FormField>
      </section>

      <section className="bg-bg2 flex flex-col gap-4 rounded-xl p-5">
        <h2 className="text-font-cl1 text-sm font-semibold">{t("addressSection")}</h2>

        <div className="grid grid-cols-2 gap-3">
          <FormField
            id="houseNo"
            required
            label={t("houseNo")}
            error={errorText(errors.houseNo?.message)}
          >
            <Input
              id="houseNo"
              type="text"
              autoComplete="off"
              placeholder={t("houseNoPlaceholder")}
              className={inputClassName}
              {...register("houseNo")}
            />
          </FormField>
          <FormField id="moo" label={t("moo")}>
            <Input
              id="moo"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={t("mooPlaceholder")}
              className={inputClassName}
              {...register("moo")}
            />
          </FormField>
        </div>

        <AddressPicker
          provinceId={provinceId}
          districtId={districtId}
          subDistrictId={subDistrictId}
          onChange={(next) => {
            // Re-validate as the worker fixes things, but only once they have
            // tried to submit — no red text on a form they are still filling.
            const options = { shouldValidate: isSubmitted };
            setValue("provinceId", next.provinceId, options);
            setValue("districtId", next.districtId, options);
            setValue("subDistrictId", next.subDistrictId, options);
          }}
          errors={{
            provinceId: errorText(errors.provinceId?.message),
            districtId: errorText(errors.districtId?.message),
            subDistrictId: errorText(errors.subDistrictId?.message),
          }}
        />
      </section>
    </form>
  );
}
