"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { MaskedInput } from "@/components/shared/masked-input";
import { Input } from "@/components/shadcn/input";
import { screenerSchema, type Screener, type ScreenerDraft } from "@/lib/validation/screener";

export const SCREENER_FORM_ID = "screener-form";

const inputClassName =
  "text-font-cl1 placeholder:text-font-cl2 h-auto border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0";

type Props = {
  defaultValues?: Screener;
  onSubmit: (screener: Screener) => void;
};

/**
 * The details of whoever fills the survey in for someone else. Asked once:
 * the wizard keeps them for every person screened until the tab closes.
 */
export function ScreenerForm({ defaultValues, onSubmit }: Props) {
  const t = useTranslations("assessment.screener");
  const tValidation = useTranslations("validation");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ScreenerDraft, unknown, Screener>({
    resolver: zodResolver(screenerSchema),
    defaultValues,
  });

  const errorText = (message: string | undefined) => message && tValidation(message);

  return (
    <form id={SCREENER_FORM_ID} onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-font-cl1 text-sm leading-relaxed font-semibold">{t("title")}</h1>
        <p className="text-font-cl2 text-xs">{t("subtitle")}</p>
      </div>

      <section className="bg-bg2 flex flex-col gap-4 rounded-xl p-5">
        <h2 className="text-font-cl1 text-sm font-semibold">{t("section")}</h2>

        <FormField
          id="screenerFirstName"
          required
          label={t("firstName")}
          error={errorText(errors.firstName?.message)}
        >
          <Input
            id="screenerFirstName"
            type="text"
            autoComplete="given-name"
            placeholder={t("firstNamePlaceholder")}
            className={inputClassName}
            {...register("firstName")}
          />
        </FormField>

        <FormField
          id="screenerLastName"
          required
          label={t("lastName")}
          error={errorText(errors.lastName?.message)}
        >
          <Input
            id="screenerLastName"
            type="text"
            autoComplete="family-name"
            placeholder={t("lastNamePlaceholder")}
            className={inputClassName}
            {...register("lastName")}
          />
        </FormField>

        <FormField
          id="screenerPhone"
          required
          label={t("phone")}
          error={errorText(errors.phone?.message)}
        >
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <MaskedInput
                id="screenerPhone"
                groups={[3, 3, 4]}
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                autoComplete="tel-national"
                placeholder={t("phonePlaceholder")}
                className={inputClassName}
              />
            )}
          />
        </FormField>
      </section>

      <div className="flex items-start gap-2.5 px-1">
        <Info className="text-btn1 mt-0.5 size-4 shrink-0" />
        <p className="text-font-cl2 text-xs leading-relaxed">{t("note")}</p>
      </div>
    </form>
  );
}
