"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { MaskedInput } from "@/components/shared/masked-input";
import { Input } from "@/components/shadcn/input";
import { readRecent } from "@/lib/recent";
import { screenerSchema, type Screener, type ScreenerDraft } from "@/lib/validation/screener";

export const SCREENER_FORM_ID = "screener-form";

const inputClassName =
  "text-font-cl1 placeholder:text-font-cl2 h-auto border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0";

const formatPhone = (phone: string) =>
  `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;

type Props = {
  defaultValues?: Screener;
  onSubmit: (screener: Screener) => void;
};

/**
 * The details of whoever fills the survey in for someone else. Asked once:
 * the wizard keeps them for every person screened until the tab closes. The
 * screeners of past sessions are offered as one-tap picks, as the address
 * pickers offer recent areas.
 */
export function ScreenerForm({ defaultValues, onSubmit }: Props) {
  const t = useTranslations("assessment.screener");
  const tValidation = useTranslations("validation");
  const [recent] = useState(() => readRecent().screener);

  const {
    register,
    control,
    handleSubmit,
    reset,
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

      {recent.length > 0 && (
        <section className="bg-bg4 flex flex-col rounded-xl border border-gray-200 py-1.5">
          <h2 className="text-font-cl2 px-4 pt-1.5 pb-1 text-xs font-semibold">{t("recent")}</h2>
          {recent.map((entry) => (
            <button
              key={entry.phone}
              type="button"
              onClick={() => reset(entry)}
              className="text-font-cl1 flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm hover:bg-gray-50"
            >
              <Clock className="text-font-cl2 size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">
                {entry.firstName} {entry.lastName}
              </span>
              <span className="text-font-cl2 shrink-0 text-xs">{formatPhone(entry.phone)}</span>
            </button>
          ))}
        </section>
      )}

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
    </form>
  );
}
